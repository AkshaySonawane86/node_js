const http = require('http');

const port = process.env.PORT || 3000;

const server = http.createServer((req, res)=>{
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/html')
    if(req.url == '/'){
        res.statusCode = 200;
    res.end('<h1> This is codeWithHarry </h1> <p> Hello </p>');
    }
    else if(req.url == '/about')
    {
        res.statusCode = 200;
        res.end('<h1> This is about page </h1> <p> Hello </p>');
    }
    else if(req.url == '/hello')
    {
        res.statusCode = 200;
        const fs = require('fs');
        const a = fs.readFileSync('file.txt');
        console.log(a.toString());
    }
    else
    {
        res.statusCode = 404;
        res.end('<h1> Page is not found </h1> <p> Hello </p>');
    }
})

server.listen(port, ()=>{
    console.log(`Server is listening on port ${port}`);
});