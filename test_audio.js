import fs from 'fs';
if (fs.existsSync('app/arbaeen/www/audio/1.mp3')) {
    const stats = fs.statSync('app/arbaeen/www/audio/1.mp3');
    console.log('Audio file size:', stats.size);
}
