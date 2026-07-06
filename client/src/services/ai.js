export const scanForMatches = async (base64Image, keys, activeModel = 'openai', fileName = '', targetName = '') => {
  const API_URL = import.meta.env.PROD ? '' : 'http://localhost:5000';
  const response = await fetch(`${API_URL}/api/ai/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      base64Image,
      activeModel,
      keys,
      fileName,
      targetName
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Backend AI API request failed');
  }

  const matches = await response.json();
  return matches;
};
