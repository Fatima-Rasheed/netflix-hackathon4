const { execSync } = require('child_process');

const envs = {
    JWT_SECRET: "supersecretrandomstring123@",
    MONGODB_URI: "mongodb://docfatimacode_db_user:TaskManager1234@ac-2ibivok-shard-00-00.swq10bs.mongodb.net:27017,ac-2ibivok-shard-00-01.swq10bs.mongodb.net:27017,ac-2ibivok-shard-00-02.swq10bs.mongodb.net:27017/Netflix?ssl=true&replicaSet=atlas-tr14md-shard-0&authSource=admin&appName=Cluster0",
    CLOUDINARY_CLOUD_NAME: "dqpieddvj",
    CLOUDINARY_API_KEY: "947963334975827",
    CLOUDINARY_API_SECRET: "FfxGHVer46H6lkGCfkQVVr2rEe8"
};

for (const [key, value] of Object.entries(envs)) {
    try {
        console.log(`Adding ${key}...`);
        execSync(`vercel env rm ${key} production -y`, { stdio: 'pipe' });
    } catch(e) {}
    try {
        // Node's execSync uses cmd.exe on windows. 
        // We can use process.stdout to write directly to another process or just use file
        const fs = require('fs');
        fs.writeFileSync('temp_env_val.txt', value, 'utf8');
        execSync(`vercel env add ${key} production < temp_env_val.txt`, { stdio: 'inherit' });
    } catch(e) { console.error('Failed to add ' + key) }
}
