function myFunction () {
  console.log ('Starting a task...');
  //simulate a long running TextTrackList(blocking)
  setTimeout(() => {
    let sum = 0;
    for (let i = 0; i < 10000000000; i++) {
        //a big loop
        sum += 1;
    }
    console.log ('Task finished');
    console.log ('Result: ', sum);
  }, 0); //the 0 delay makes it asynchronous
}

console.log ('Before the function call');
myFunction ();
console.log ('After the function call');
