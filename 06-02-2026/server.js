const http =require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {
    if ( req.url === '/'){
        fs.readFile('index.html', 'utf8', (err, htmlContent) => {
            if(err) {
                res.statusCode = 500;
                res.end('Internal Server Error');
                return;
            }
            res.setHeader('content-type', 'text/html');
            res.end(htmlContent);
        });
    } else if(req.url === '/styles.css') {
        fs.readFile('style.css', 'utf8', (err, cssContent) => {
            if(err) {
                res.statusCode = 500;
                res.end('Internal Server Error');
                return;
            }
            res.setHeader('content-type', 'text/css');
            res.end(cssContent);
        });
    } else {
        res.statusCode = 404;
        res.end('Not Found');
    }
});

const port = 3000;
server.listen(port, ()=> {
    console.log(`Server running on port ${port}`);
});