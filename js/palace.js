import { getDB } from './db.js';

const fartpalace = new WebsimSocket();

export async function sendToPoGePalace(cardData) {
  try {
    // First fetch the image and convert it to a File object
    const response = await fetch(cardData.imageUrl);
    const blob = await response.blob();
    const file = new File([blob], `${cardData.name}.png`, { type: 'image/png' });
    
    // Upload image to websim storage
    const backupImageUrl = await websim.upload(file);
    
    // Update local IndexDB record with backup URL
    if (cardData.id) {
      const db = getDB(); 
      const transaction = db.transaction(['cards'], 'readwrite');
      const store = transaction.objectStore('cards');
      const request = store.get(cardData.id);
      
      request.onsuccess = () => {
        const record = request.result;
        if (record) {
          record.backupImageUrl = backupImageUrl;
          store.put(record);
        }
      };
    }
    
    // Create a new record in the FartPalace collection
    const fartRecord = await fartpalace.collection('farts').create({
      name: cardData.name,
      description: cardData.description,
      type: cardData.type, 
      height: cardData.height, 
      weight: cardData.weight,
      imageUrl: cardData.imageUrl,
      backupImageUrl: backupImageUrl,
      origin_trainer: fartpalace.party.client.username
    });
    
    console.log('New FartPalace record created:', fartRecord);

    const allFarts = await fartpalace.collection('farts').getList();
    console.log('Current FartPalace collection:', allFarts);

    fartpalace.collection('farts').subscribe((farts) => {
      console.log('FartPalace collection updated:', farts);
    });

    return fartRecord;
  } catch (error) {
    console.error('Error sending to FartPalace:', error);
    throw error;
  }
}