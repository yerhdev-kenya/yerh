const g = { description: null };
try {
    console.log(g.description?.toLowerCase().includes("test"));
} catch (e) {
    console.log("ERROR 1:", e.message);
}

const c = null;
try {
    console.log(c?.name.toLowerCase().includes("test"));
} catch (e) {
    console.log("ERROR 2:", e.message);
}

const d = { name: null };
try {
    console.log(d.name?.toLowerCase().includes("test"));
} catch (e) {
    console.log("ERROR 3:", e.message);
}
