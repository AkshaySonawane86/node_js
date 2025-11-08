const http = require('http');

const port = process.env.PORT || 3000;

const server = http.createServer((req, res)=>{
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html')
    res.end('<h1> This is codeWithHarry </h1> <p> Hello </p>');
})

server.listen(port, ()=>{
    console.log(`Server is listening on port ${port}`);
});