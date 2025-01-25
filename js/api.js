export async function getPokemonDescription() {
  try {
    const response = await fetch('/api/ai_completion', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        prompt: `Generate a creative description for a completely new, unique Fart card. The name should be original and meaningful, derived from a combination of Latin, Greek, or English root words that relate to the Fart's characteristics. For example:
        - "Gaseous Rex" (from gas + rex: king)
        - "Stinkulous" (from stink + nebulous)
        - "Methanus" (from methane + anus)
        
        Be imaginative and original. Include its type, potency (height), volume (weight), and a brief poetic description of its characteristics and effects. The description should capture the humorous and whimsical nature of the Fart world. Each response should be different from previous ones.

        interface Response {
          name: string;
          description: string;
          type: string;
          height: string; // potency
          weight: string; // volume
        }

        Example response (generate something completely different):
        {
          "name": "Methanoix",
          "description": "A mystical gaseous entity whose ethereal clouds shimmer with an otherworldly green glow. Its presence causes uncontrollable giggling and nose-pinching among those nearby.",
          "type": "Gas/Toxic",
          "height": "8.5 PSI",
          "weight": "2.3 L"
        }`,
        data: ""
      }),
    });
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching Fart description:', error);
    return {
      name: 'Error',
      description: 'Failed to generate Fart description',
      type: 'Unknown',
      height: 'Unknown',
      weight: 'Unknown'
    };
  }
}

export async function generatePokemonImage(description) {
  try {
    const response = await fetch('/api/ai_completion', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        prompt: `Generate a unique image URL for a cartoon Fart based on this description: "cartoon Fart ${description}". Each response should be different and creative. Return a URL to an image that matches the description.

        interface Response {
          imageUrl: string;
        }

        Example response (generate something different):
        {
          "imageUrl": "https://example.com/fart-image.jpg"
        }`,
        data: description
      }),
    });
    const data = await response.json();
    return data.imageUrl;
  } catch (error) {
    console.error('Error generating Fart image:', error);
    return null;
  }
}