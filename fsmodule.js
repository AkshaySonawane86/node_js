const { error } = require('console');
const fs = require('fs');

// fs.readFile('file.txt','utf8',(err,data)=>
// {
//     console.log(err,data)
// })

// const a = fs.readFileSync('file.txt');
// console.log(a);   //this is use code top to bottom
// console.log(a.toString()); // when any string

fs.writeFile('file2.txt','This is the data',()=>{
    console.log('Written to the file');
})

console.log('Finished reading file')