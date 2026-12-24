const commands = [
  { type: 'M', x: 50, y: 150 },
  { type: 'C', x1: 100, y1: 50, x2: 300, y2: 50, x: 350, y: 150 }
];  
let activeCommandType = 'L';
let draggedPoint = null;
const btnM = document.getElementById('btn-m');
const btnL = document.getElementById('btn-l');
const btnC = document.getElementById('btn-c');
const btnZ = document.getElementById('btn-z');
const btnUndo = document.getElementById('btn-undo');  
const btnClear = document.getElementById('btn-clear');
const btnCopy = document.getElementById('btn-copy');
const commandList = document.getElementById('command-list');
const previewPath = document.getElementById('preview-path');
const previewHandles = document.getElementById('preview-handles');
const previewSvg = document.getElementById('preview-svg');
const pathOutput = document.getElementById('path-output');  
function init() {
  setupEvents();
  render();
}
function setupEvents() {
  btnM.addEventListener('click', () => setActiveType('M'));
  btnL.addEventListener('click', () => setActiveType('L'));  
  btnC.addEventListener('click', () => setActiveType('C'));
  btnZ.addEventListener('click', () => addCommand('Z'));
  btnUndo.addEventListener('click', undoCommand);
  btnClear.addEventListener('click', clearCommands);
  btnCopy.addEventListener('click', copyPathData);
  previewSvg.addEventListener('click', handleCanvasClick);
  previewSvg.addEventListener('mousemove', handleCanvasMove);  
  window.addEventListener('mouseup', handleCanvasRelease);
}
function setActiveType(type) {
  activeCommandType = type;
}
function addCommand(type, x = 200, y = 150) {
  if (type === 'M') {  
    commands.push({ type, x, y });
  } else if (type === 'L') {
    commands.push({ type, x, y });
  } else if (type === 'C') {
    const last = getLastCoord();
    const px = last ? last.x : 0;
    const py = last ? last.y : 0;  
    commands.push({ type, x1: px + 50, y1: py - 50, x2: x - 50, y2: y - 50, x, y });
  } else if (type === 'Z') {
    commands.push({ type });
  }
  render();
}
function undoCommand() {  
  commands.pop();
  render();
}
function clearCommands() {
  commands.length = 0;
  render();
}  
function getLastCoord() {
  for (let i = commands.length - 1; i >= 0; i--) {
    const c = commands[i];
    if (c.x !== undefined && c.y !== undefined) {
      return { x: c.x, y: c.y };
    }
  }  
  return null;
}
function handleCanvasClick(e) {
  if (e.target.classList.contains('handle')) return;
  const pt = getSvgPoint(e);
  addCommand(activeCommandType, Math.round(pt.x), Math.round(pt.y));
}  
function handleCanvasMove(e) {
  if (!draggedPoint) return;
  const pt = getSvgPoint(e);
  const cmd = commands[draggedPoint.index];
  if (draggedPoint.prop === 'main') {
    cmd.x = Math.round(pt.x);
    cmd.y = Math.round(pt.y);  
  } else if (draggedPoint.prop === 'x1') {
    cmd.x1 = Math.round(pt.x);
    cmd.y1 = Math.round(pt.y);
  } else if (draggedPoint.prop === 'x2') {
    cmd.x2 = Math.round(pt.x);
    cmd.y2 = Math.round(pt.y);
  }  
  render();
}
function handleCanvasRelease() {
  draggedPoint = null;
}
function getSvgPoint(e) {
  const pt = previewSvg.createSVGPoint();  
  pt.x = e.clientX;
  pt.y = e.clientY;
  return pt.matrixTransform(previewSvg.getScreenCTM().inverse());
}
function generatePathString() {
  return commands.map(c => {
    if (c.type === 'M') return `M ${c.x} ${c.y}`;  
    if (c.type === 'L') return `L ${c.x} ${c.y}`;
    if (c.type === 'C') return `C ${c.x1} ${c.y1}, ${c.x2} ${c.y2}, ${c.x} ${c.y}`;
    if (c.type === 'Z') return 'Z';
    return '';
  }).join(' ');
}
function render() {  
  const pathStr = generatePathString();
  previewPath.setAttribute('d', pathStr);
  pathOutput.value = pathStr;
  renderList();
  renderHandles();
}
function renderList() {  
  commandList.innerHTML = '';
  commands.forEach((c, index) => {
    const li = document.createElement('li');
    li.className = 'command-item';
    let text = `${c.type}`;
    if (c.x !== undefined) text += ` ${c.x}, ${c.y}`;
    li.textContent = text;  
    const delBtn = document.createElement('button');
    delBtn.className = 'btn-secondary';
    delBtn.textContent = 'Remove';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      commands.splice(index, 1);
      render();  
    });
    li.appendChild(delBtn);
    commandList.appendChild(li);
  });
}
function renderHandles() {
  previewHandles.innerHTML = '';  
  commands.forEach((c, index) => {
    if (c.x !== undefined && c.y !== undefined) {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', c.x);
      circle.setAttribute('cy', c.y);
      circle.setAttribute('r', 6);
      circle.setAttribute('class', 'handle');  
      circle.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        draggedPoint = { index, prop: 'main' };
      });
      previewHandles.appendChild(circle);
    }
    if (c.type === 'C') {  
      const line1 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line1.setAttribute('x1', c.x1);
      line1.setAttribute('y1', c.y1);
      const prev = commands[index - 1] || { x: 0, y: 0 };
      line1.setAttribute('x2', prev.x || 0);
      line1.setAttribute('y2', prev.y || 0);
      line1.setAttribute('stroke', 'var(--line)');  
      previewHandles.appendChild(line1);
      const c1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c1.setAttribute('cx', c.x1);
      c1.setAttribute('cy', c.y1);
      c1.setAttribute('r', 4);
      c1.setAttribute('class', 'handle');
      c1.addEventListener('mousedown', (e) => {  
        e.stopPropagation();
        draggedPoint = { index, prop: 'x1' };
      });
      previewHandles.appendChild(c1);
      const line2 = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line2.setAttribute('x1', c.x2);
      line2.setAttribute('y1', c.y2);  
      line2.setAttribute('x2', c.x);
      line2.setAttribute('y2', c.y);
      line2.setAttribute('stroke', 'var(--line)');
      previewHandles.appendChild(line2);
      const c2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c2.setAttribute('cx', c.x2);
      c2.setAttribute('cy', c.y2);  
      c2.setAttribute('r', 4);
      c2.setAttribute('class', 'handle');
      c2.addEventListener('mousedown', (e) => {
        e.stopPropagation();
        draggedPoint = { index, prop: 'x2' };
      });
      previewHandles.appendChild(c2);  
    }
  });
}
function copyPathData() {
  navigator.clipboard.writeText(pathOutput.value);
  btnCopy.textContent = 'Copied';
  setTimeout(() => {  
    btnCopy.textContent = 'Copy Code';
  }, 1000);
}
init();


