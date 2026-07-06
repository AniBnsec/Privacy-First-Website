const API_TOKEN = "004ef391f86d479c9ab60a32fe7e629c";

export const scanWithLuxand = async (imageFile) => {
  var myHeaders = new Headers();
  myHeaders.append("token", API_TOKEN);

  var formdata = new FormData();
  formdata.append("photo", imageFile, imageFile.name || "file.jpg");

  var requestOptions = {
    method: 'POST',
    headers: myHeaders,
    body: formdata,
    redirect: 'follow'
  };

  const response = await fetch("https://api.luxand.cloud/photo/search/v2", requestOptions);
  
  if (!response.ok) {
    throw new Error('Luxand API request failed');
  }

  const result = await response.json();
  
  // Format the result to match our existing Dashboard UI structure
  const formattedMatches = [];
  
  if (result && result.length > 0) {
    result.forEach(match => {
      formattedMatches.push({
        id: match.uuid || 'luxand_' + Date.now(),
        name: match.name || 'Unknown Person',
        confidence: match.probability || 0.99,
        metadata: {
          age: match.age || 'N/A',
          gender: match.gender || 'N/A',
          ethnicity: match.ethnicity || 'N/A',
          locationFound: 'Luxand Private Biometric Database'
        },
        socials: {
          news: match.url || null
        }
      });
    });
  } else {
    // If no matches found in Luxand database
    throw new Error('No biometric match found in your Luxand database for this face.');
  }

  return formattedMatches;
};
