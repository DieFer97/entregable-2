export type FaceAnalysisResult = {
  age: number;
  gender: 'Man' | 'Woman';
  emotion: string;
  emotion_scores?: Record<string, number>;
};

const BASE_URL = 'http://192.168.137.8:8000';

export async function analyzeFaceFromUri(uri: string): Promise<FaceAnalysisResult> {
  const formData = new FormData();

  const filename = uri.split('/').pop() || 'photo.jpg';
  const file: any = {
    uri,
    name: filename,
    type: 'image/jpeg',
  };

  formData.append('file', file);

  const response = await fetch(`${BASE_URL}/analyze-face`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    console.warn('Error response from API:', text);
    throw new Error('Error en el análisis facial');
  }

  const data = (await response.json()) as FaceAnalysisResult;
  return data;
}

