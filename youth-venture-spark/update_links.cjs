const fs = require('fs');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = dir + '/' + file;
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
            results.push(file);
        }
    });
    return results;
}

const files = walk('src');
files.forEach(file => {
  // Skip publicRoutes and PublicMarketplace which we want to keep as /marketplace
  if (file.includes('publicRoutes.tsx') || file.includes('PublicMarketplace.tsx')) return;
  if (file.includes('Navbar.tsx')) return; // handled this manually

  let content = fs.readFileSync(file, 'utf8');
  let changed = false;
  
  if (content.includes('"/marketplace"')) {
    content = content.replace(/"\/marketplace"/g, '"/dashboard/marketplace"');
    changed = true;
  }
  if (content.includes('`/marketplace/')) {
    content = content.replace(/`\/marketplace\//g, '`/dashboard/marketplace/');
    changed = true;
  }
  if (content.includes('to="/marketplace/')) {
    content = content.replace(/to="\/marketplace\//g, 'to="/dashboard/marketplace/');
    changed = true;
  }
  if (content.includes('"/marketplace/')) {
    content = content.replace(/"\/marketplace\//g, '"/dashboard/marketplace/');
    changed = true;
  }
  
  if (changed) {
    fs.writeFileSync(file, content);
    console.log('Updated ' + file);
  }
});
