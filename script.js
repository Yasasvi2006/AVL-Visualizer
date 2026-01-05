class Node {
    constructor(val) {
        this.val = val; this.left = null; this.right = null; this.height = 1;
    }
}

class AVLTree {
    constructor() { this.root = null; }
    h(n) { return n ? n.height : 0; }
    b(n) { return n ? this.h(n.left) - this.h(n.right) : 0; }

    rotate(y, isLeft) {
        let x = isLeft ? y.right : y.left;
        let T2 = isLeft ? x.left : x.right;
        if (isLeft) { x.left = y; y.right = T2; } 
        else { x.right = y; y.left = T2; }
        y.height = Math.max(this.h(y.left), this.h(y.right)) + 1;
        x.height = Math.max(this.h(x.left), this.h(x.right)) + 1;
        return x;
    }

    insert(node, val) {
        if (!node) return new Node(val);
        if (val < node.val) node.left = this.insert(node.left, val);
        else if (val > node.val) node.right = this.insert(node.right, val);
        else return node;

        node.height = 1 + Math.max(this.h(node.left), this.h(node.right));
        let bal = this.b(node);

        // Left Heavy
        if (bal > 1) {
            if (val < node.left.val) {
                setRot("Right Rotation (LL Case)");
                return this.rotate(node, false);
            } else {
                setRot("Left-Right Rotation (LR Case)");
                node.left = this.rotate(node.left, true);
                return this.rotate(node, false);
            }
        }
        // Right Heavy
        if (bal < -1) {
            if (val > node.right.val) {
                setRot("Left Rotation (RR Case)");
                return this.rotate(node, true);
            } else {
                setRot("Right-Left Rotation (RL Case)");
                node.right = this.rotate(node.right, false);
                return this.rotate(node, true);
            }
        }
        return node;
    }

    delete(node, val) {
        if (!node) return null;
        if (val < node.val) node.left = this.delete(node.left, val);
        else if (val > node.val) node.right = this.delete(node.right, val);
        else {
            if (!node.left || !node.right) {
                node = node.left ? node.left : node.right;
            } else {
                let temp = this.getMin(node.right);
                node.val = temp.val;
                node.right = this.delete(node.right, temp.val);
            }
        }
        if (!node) return null;

        node.height = 1 + Math.max(this.h(node.left), this.h(node.right));
        let bal = this.b(node);

        // Left Heavy
        if (bal > 1) {
            if (this.b(node.left) >= 0) {
                setRot("Right Rotation (Delete - LL)");
                return this.rotate(node, false);
            } else {
                setRot("Left-Right Rotation (Delete - LR)");
                node.left = this.rotate(node.left, true);
                return this.rotate(node, false);
            }
        }
        // Right Heavy
        if (bal < -1) {
            if (this.b(node.right) <= 0) {
                setRot("Left Rotation (Delete - RR)");
                return this.rotate(node, true);
            } else {
                setRot("Right-Left Rotation (Delete - RL)");
                node.right = this.rotate(node.right, false);
                return this.rotate(node, true);
            }
        }
        return node;
    }

    getMin(node) {
        while (node.left) node = node.left;
        return node;
    }
}

const tree = new AVLTree();
let highlightVal = null;

function setRot(m) { document.getElementById('rotation-text').innerText = m; }

function render() {
    const canvas = d3.select("#avl-canvas");
    canvas.selectAll("*").remove();
    if (!tree.root) return;

    const w = document.getElementById('avl-canvas').clientWidth;
    const svg = canvas.append("svg").attr("width", w).attr("height", 500)
        .append("g").attr("transform", "translate(0,60)");

    const root = d3.hierarchy(tree.root, d => {
        let res = [];
        if (d.left || d.right) {
            res.push(d.left || { val: null, dummy: true });
            res.push(d.right || { val: null, dummy: true });
        }
        return res;
    });

    d3.tree().size([w, 200])(root); 

    svg.selectAll(".link").data(root.links().filter(d => !d.target.data.dummy))
        .enter().append("line").attr("class", "link")
        .attr("x1", d => d.source.x).attr("y1", d => d.source.y)
        .attr("x2", d => d.target.x).attr("y2", d => d.target.y);

    const nodes = svg.selectAll(".node").data(root.descendants().filter(d => !d.data.dummy))
        .enter().append("g")
        .attr("class", d => d.data.val === highlightVal ? "node active" : "node")
        .attr("transform", d => `translate(${d.x},${d.y})`);

    nodes.append("circle").attr("r", 20);

    nodes.append("text").attr("class", "node-text").attr("dy", 5)
        .attr("text-anchor", "middle").text(d => d.data.val);

    nodes.append("text").attr("class", "bf-text").attr("dy", 35)
        .attr("text-anchor", "middle").text(d => `BF: ${tree.b(d.data)}`);
}

function onInsert() {
    const v = parseInt(document.getElementById('node-input').value);
    if (!isNaN(v)) { 
        setRot("Inserting " + v + "..."); 
        tree.root = tree.insert(tree.root, v); 
        render(); 
    }
}

function onDelete() {
    const v = parseInt(document.getElementById('node-input').value);
    if (!isNaN(v)) { 
        setRot("Deleting " + v + "..."); 
        tree.root = tree.delete(tree.root, v); 
        render(); 
    }
}

async function onSearch() {
    const v = parseInt(document.getElementById('node-input').value);
    if (isNaN(v)) return;
    
    let curr = tree.root;
    let found = false;
    setRot("Searching for " + v + "...");

    while (curr) {
        highlightVal = curr.val;
        render();
        await new Promise(r => setTimeout(r, 600));

        if (v === curr.val) {
            found = true;
            break;
        }
        curr = v < curr.val ? curr.left : curr.right;
    }

    if (found) {
        setRot(`Found node ${v}!`);
        await new Promise(r => setTimeout(r, 1500)); 
    } else {
        setRot(`Node ${v} not found`);
        await new Promise(r => setTimeout(r, 1000)); 
    }

    highlightVal = null; 
    render(); 
}

async function handleTraverse(type) {
    if (!tree.root) return;
    document.getElementById('sequence-txt').innerText = "Processing...";
    let seq = [];
    const walk = (n) => {
        if (!n) return;
        if (type === 'pre') seq.push(n.val);
        walk(n.left);
        if (type === 'in') seq.push(n.val);
        walk(n.right);
        if (type === 'post') seq.push(n.val);
    };
    walk(tree.root);
    
    document.getElementById('sequence-txt').innerText = seq.join(" → ");
    for (let v of seq) { 
        highlightVal = v; 
        render(); 
        await new Promise(r => setTimeout(r, 600)); 
    }
    highlightVal = null; 
    render();
}

function onClear() { 
    tree.root = null; 
    render(); 
    setRot("None"); 
    document.getElementById('sequence-txt').innerText = "...";
}