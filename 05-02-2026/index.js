import http from 'http';
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const server = http.createServer((req, res) => {
    const filePath = path.join(__dirname, "message.txt");

    fs.readFile(filePath, "utf-8", (err, data) => {
        if(err) {
            res.writeHead(500, { "content-type": "text/plain"});
            res.end("Error reading file");
        } else {
            res.writeHead(200, { "content-type": "text/plain"});
            res.end(data);
        }
    });
});

server.listen(300, () => {
    console.log("server is running on port 3000");
});