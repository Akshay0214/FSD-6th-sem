const fs = require ('fs').promises;

async function writeFileExample () {
  try {
    //write text to a file
    await fs.writeFile('myfile.txt', 'hello, world', 'utf8');
    //write json data
    const data = { name: 'john', age: 30, city: 'New York'};
    await fs.writeFile('data.json', JSON.stringify(data, null, 2), 'utf8');

    console.log ('File created successfully');
  } catch (err) {
    console.log ('Error writing file: ', err);
  }
}

writeFileExample();