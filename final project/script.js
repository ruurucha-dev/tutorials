async function loadData() {  // loadData - name of the function. It will fetch and provide json text as object, within the ()s
  try {                      //try to load this data, else give error
    const response = await fetch('./directoryofspells.json'); // acquires data from directory of spells
    const spelldata = await response.json(); // response.json parses json file and returns the content text as objects
    console.log('data loaded', spelldata); //shows data loaded on the console
    return spelldata; // returns the spelldata
  } catch (error) { // what to give when error occurs
    console.error('Failed to load data:', error);
    throw new Error('Could not load data. Is the page running in Live Server?');
  }
}

const marginX = 220;
const marginY = 40;

// Get HTML elements of the spell pop-up
const popup = document.getElementById('spell-popup');
const popupTitle = document.getElementById('popup-title');
const popupDescription = document.getElementById('popup-description');
const popupColor = document.getElementById('popup-color');
const closeBtn = document.getElementById('close-popup');

closeBtn.addEventListener('click', () => {
  popup.classList.remove('active');
});

const width = 1446; //added here in addition to the flex in css cause otherwise the code down ahead won't work.
const height = 400;

const svg = d3.create("svg")
  .attr("viewBox", `0 0 ${width} ${height}`) //the ${width} and ${height} set an internal ruler which helps map out spell positions through coordinates
  .attr("width", "100%")   //sets the actual dimensions of the svg
  .attr("height", "100%"); //sets the actual dimensions of the svg

document.getElementById("chart-view").append(svg.node()); //.appendnode() will add the functions mentioned at the end of the chart-view div

function textfromwords(names) {
  svg                  //svg canvas created earlier
    .selectAll("text") // reserving space for each <text> element 
    .data(names)
    .join("text")
    .text((d) => d.SpellName) //a FUNCTION not a FUNCTION call, parsing each spell and returning it as is.
    .attr("x", () => (marginX + Math.random() * (width - 2 * marginX)) | 0)
    .attr("y", () => (marginY + Math.random() * (height - 2 * marginY)) | 0);
}

let priority = 0;

function hovereffects() {
  svg
    .selectAll("text")
    .on("mouseover", function () {
      d3.select(this).raise();
      svg.call(occlusion);
    })
    .on("mouseout", function () {
      svg.call(occlusion);
    })
    .on("click", (event, d) => {
      const node = d3.select(event.currentTarget);
      const cur = node.attr("data-priority");
      node
        .attr("data-priority", cur ? null : ++priority)
        .classed("prioritized", !cur);

      const [x, y] = d3.pointer(event, document.getElementById("chart-view"));
      popup.style.left = `${x + 12}px`;
      popup.style.top = `${y + 12}px`;
      popupTitle.textContent = d.SpellName;

      popupDescription.innerHTML = `<strong>What the Spell Does:</strong> <br> ${d.Description}`;
      popupColor.innerHTML = `<strong>Color of the spell:</strong> <br> ${d.Color}`;
      popup.classList.add("active");
      svg.call(occlusion);
    });
}

function occlusion(svg, against = "text") {
  const nodes = d3
    .sort(svg.selectAll(against), (node) => +node.getAttribute("data-priority"))
    .reverse()
    .map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { node, x, y, width, height };
    });

  const visible = [];
  for (const d of nodes) {
    const occluded = visible.some((e) => intersectRect(d, e));
    d3.select(d.node).classed("occluded", occluded);
    if (!occluded) visible.push(d);
  }
  return visible;
}

function intersectRect(a, b) {
  return !(
    a.x + a.width < b.x ||
    b.x + b.width < a.x ||
    a.y + a.height < b.y ||
    b.y + b.height < a.y
  );
}

async function start() {
  const nameslist = await loadData(); // wait and load array of 20 spell objects and save these in const nameslist
  textfromwords(nameslist);
  hovereffects();
  svg.call(occlusion);
}

  start();

  //addEventListener("mouseover", (event) => {   })
// function getRandomArbitrary(min, max) {
//   return Math.random() * (max - min) + min;
// }

// document.querySelector('#make-lists').addEventListener('click', () => {
//   priceCounts = {};
//   restaurants.forEach((restaurant) => {
//   priceCounts[restaurant.priceRange] = (priceCounts[restaurant.priceRange] || 0) + 1;
//   });
//   // YOUR CODE HERE
//   // Hint: count into priceCounts with restaurants.forEach, exactly as in Tutorial 6
//   priceLabels = Object.keys(priceCounts);     // gives ['$$', '$$$', ...]
//   priceNumbers = Object.values(priceCounts); // gives [3, 2, ...]

//   showShape('#lists-output', `labels  = ${toText(priceLabels)}\nnumbers = ${toText(priceNumbers)}`);
//   setButton('#draw-bar', true);
//   setButton('#order-bars', true);
// });