const canvas = document.getElementById('paintCanvas');
const ctx = canvas.getContext('2d');
const colorPicker = document.getElementById('colorPicker');
const brushSize = document.getElementById('brushSize');
const saveBtn = document.getElementById('saveBtn');
const loadBtn = document.getElementById('loadBtn');
const drawingList = document.getElementById('drawingList');

let drawing = false;
let strokes = [];
let currentStroke = null;

// Start drawing
canvas.addEventListener('mousedown', e => {
  drawing = true;
  currentStroke = {
    color: colorPicker.value,
    size: brushSize.value,
    points: [[e.offsetX, e.offsetY]]
  };
});

// Draw
canvas.addEventListener('mousemove', e => {
  if (!drawing) return;
  const x = e.offsetX;
  const y = e.offsetY;
  const lastPoint = currentStroke.points[currentStroke.points.length - 1];

  ctx.strokeStyle = currentStroke.color;
  ctx.lineWidth = currentStroke.size;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(lastPoint[0], lastPoint[1]);
  ctx.lineTo(x, y);
  ctx.stroke();

  currentStroke.points.push([x, y]);
});

// Stop drawing
canvas.addEventListener('mouseup', () => {
  drawing = false;
  strokes.push(currentStroke);
});

// Save drawing
saveBtn.addEventListener('click', () => {
  fetch('/api/drawings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ strokes })
  })
  .then(res => res.json())
  .then(data => alert(`Saved! ID: ${data.id}`))
  .catch(err => console.error(err));
});

// Load all drawings
loadBtn.addEventListener('click', async () => {
  const res = await fetch('/api/drawings');
  const drawings = await res.json();
  drawingList.innerHTML = '';

  drawings.forEach(d => {
    const li = document.createElement('li');
    li.className = 'list-group-item list-group-item-action';
    li.textContent = `${d.title} (id: ${d.id})`;
    li.style.cursor = 'pointer';

    li.addEventListener('click', async () => {
      const res = await fetch(`/api/drawings/${d.id}`);
      const drawing = await res.json();
      redrawCanvas(drawing.strokes);
    });

    drawingList.appendChild(li);
  });
});

// Redraw function
function redrawCanvas(strokesToDraw) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  strokesToDraw.forEach(stroke => {
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.size;
    ctx.lineCap = "round";

    for (let i = 1; i < stroke.points.length; i++) {
      const [x1, y1] = stroke.points[i - 1];
      const [x2, y2] = stroke.points[i];
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  });

  strokes = strokesToDraw; // allow further edits
}
