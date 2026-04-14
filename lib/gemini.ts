const GEMINI_API_KEY = 'AIzaSyBksurllSMXxLPxCDweBDiQjL9-X0ELbak';

const MODELS = [
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite',
  'gemini-1.0-pro-vision',
];

const BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

export async function listAvailableModels() {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${GEMINI_API_KEY}`
    );
    const data = await response.json();
    console.log('[Gemini] Available models:', data.models?.map((m: any) => m.name));
    return data;
  } catch (error) {
    console.error('[Gemini] Error listing models:', error);
  }
}

const DEMO_MODE = false; // set to false for production

export async function analyzeFoodImage(imageBase64: string): Promise<FoodAnalysis> {
  if (DEMO_MODE) {
    return {
      name: 'Nasi Goreng Spesial',
      calories: 650,
      protein: 18,
      carbs: 85,
      fat: 25,
      portion: 350,
      confidence: 0.95,
      allergens: ['Telur', 'Kedelai'],
    } as any;
  }

  console.log('[Gemini] Starting analysis...');
  
  try {
    const urls = MODELS.map(m => `${BASE_URL}/${m}:generateContent`);
    let response: Response = null as any;
    let success = false;

    for (const url of urls) {
      if (success) break;
      
      for (let attempt = 1; attempt <= 3; attempt++) {
        response = await makeGeminiRequest(url, imageBase64);
        
        if (response.ok) {
          success = true;
          break;
        }

        if (response.status === 503) {
          console.log(`[Gemini] 503 on ${url.split('/').pop()}, attempt ${attempt}/3... waiting 3s`);
          await new Promise(r => setTimeout(r, 3000));
          continue; 
        }

        if (response.status === 429) {
          const modelName = url.split('/models/')[1]?.split(':')[0];
          console.log(`[Gemini] 429 Rate limited on ${modelName}, waiting 60s before next model...`);
          await new Promise(r => setTimeout(r, 60000));
          break; // shift to next fallback model
        }
        
        break; 
      }
    }

    if (!success) {
      console.warn('[Gemini] All models failed — returning demo fallback result');
      return {
        name: 'Nasi Campur (Demo)',
        calories: 520,
        protein: 22,
        carbs: 68,
        fat: 18,
        fiber: 3,
        sugar: 5,
        portion: 300,
        notes: 'Mode demo aktif — API sedang tidak tersedia',
        isDemo: true,
      } as any;
    }

    console.log('[Gemini] Response status:', response.status);

    const data = await response.json();
    console.log('[Gemini] Raw response:', data);

    // Extract text from response
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      throw new Error('No response from Gemini');
    }

    console.log('[Gemini] Text response:', text);

    return robustParseJSON(text);

  } catch (error) {
    console.error('[Gemini] Error:', error);
    throw error;
  }
}

function robustParseJSON(text: string): FoodAnalysis {
  let jsonString = text.trim();
  
  // Clean off markdown
  if (jsonString.includes('```json')) {
    jsonString = jsonString.replace(/```json\n?/g, '').replace(/```\n?/g, '');
  } else if (jsonString.includes('```')) {
    jsonString = jsonString.replace(/```\n?/g, '');
  }

  let result: any = {};
  
  try {
    // Try to safely close truncated JSON arrays/objects
    if (!jsonString.trim().endsWith('}')) {
      const lastBrace = jsonString.lastIndexOf('}');
      if (lastBrace > 0) {
        jsonString = jsonString.substring(0, lastBrace + 1);
      } else {
        jsonString += '}'; 
      }
    }
    result = JSON.parse(jsonString.trim());
    console.log('[Gemini] JSON parsed cleanly:', result);
  } catch (e) {
    console.warn('[Gemini] JSON parse failed, triggering regex rescue extraction...', e);
    
    // Regex Safety Net
    const nameMatch = text.match(/"name"\s*:\s*"([^"]+)"/i);
    const confMatch = text.match(/"confidence"\s*:\s*([0-9.]+)/i);
    const caloriesMatch = text.match(/"calories"\s*:\s*([0-9]+)/i);
    const proteinMatch = text.match(/"protein"\s*:\s*([0-9]+)/i);
    const carbsMatch = text.match(/"carbs"\s*:\s*([0-9]+)/i);
    const fatMatch = text.match(/"fat"\s*:\s*([0-9]+)/i);
    const portionMatch = text.match(/"portion"\s*:\s*(?:"([^"]+)"|([0-9.]+))/i);

    if (!nameMatch) {
      throw new Error('Incomplete JSON response from Gemini - critical field missing.');
    }

    result = {
      name: nameMatch[1],
      confidence: confMatch ? parseFloat(confMatch[1]) : 0.8,
      portion: portionMatch ? (portionMatch[1] || portionMatch[2]) : 'Sedang',
      calories: caloriesMatch ? parseInt(caloriesMatch[1], 10) : 0,
      protein: proteinMatch ? parseInt(proteinMatch[1], 10) : 0,
      carbs: carbsMatch ? parseInt(carbsMatch[1], 10) : 0,
      fat: fatMatch ? parseInt(fatMatch[1], 10) : 0,
      allergens: [],
    };
    
    console.log('[Gemini] Successfully rescued via regex:', result);
  }

  return {
    name: result.name || 'Makanan',
    confidence: result.confidence || 0.8,
    portion: String(result.portion || 'Sedang'),
    calories: Number(result.calories) || 0,
    protein: Number(result.protein) || 0,
    carbs: Number(result.carbs) || 0,
    fat: Number(result.fat) || 0,
    allergens: result.allergens || [],
  };
}

async function makeGeminiRequest(url: string, imageBase64: string) {
  return fetch(`${url}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          {
            text: `Analyze this food image. Return ONLY valid JSON exactly matching this structure without trailing commas or extra formatting:
{"name":"[Indonesian Food Name]","confidence":0.85,"portion":"350","calories":450,"protein":18,"carbs":55,"fat":15,"allergens":[]}`
          },
          { inline_data: { mime_type: 'image/jpeg', data: imageBase64.replace(/^data:image\/\w+;base64,/, '') }}
        ]
      }],
      generationConfig: { temperature: 0.2, maxOutputTokens: 2048 }
    })
  });
}

export interface FoodAnalysis {
  name: string;
  confidence: number;
  portion: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  allergens: string[];
}
