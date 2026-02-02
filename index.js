const API_URL = 'http://localhost:3000'; // Hardcoded for dev

async function register(username, email, password) {
    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || data.details || 'Registration failed');
        console.log(`✅ User registered!`);
        console.log(`Role: ${data.role}`);
    } catch (e) {
        console.error(`❌ Error: ${e.message}`);
    }
}

async function login(username, password) {
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || data.details || 'Login failed');
        console.log(`✅ Login successful!`);
        console.log(`Token: ${data.token}`);
        console.log(`Role: ${data.role}`);
        const fs = require('fs');
        fs.writeFileSync('.token', data.token);
        console.log('Token saved to .token');
    } catch (e) {
        console.error(`❌ Error: ${e.message}`);
    }
}


const args = process.argv.slice(2);
const command = args[0];

if (command === 'register') {
    const userIdx = args.indexOf('--user');
    const passIdx = args.indexOf('--pass');
    const emailIdx = args.indexOf('--email');

    const username = userIdx !== -1 ? args[userIdx + 1] : null;
    const pass = passIdx !== -1 ? args[passIdx + 1] : null;
    const email = emailIdx !== -1 ? args[emailIdx + 1] : `${username}@example.com`;

    if (!username || !pass) {
        console.log('Usage: node apps/cli/index.js register --user <name> --pass <password> [--email <email>]');
        process.exit(1);
    }
    register(username, email, pass);
} else if (command === 'login') {
    const userIdx = args.indexOf('--user');
    const passIdx = args.indexOf('--pass');

    const username = userIdx !== -1 ? args[userIdx + 1] : null;
    const pass = passIdx !== -1 ? args[passIdx + 1] : null;

    if (!username || !pass) {
        console.log('Usage: node apps/cli/index.js login --user <name> --pass <password>');
        process.exit(1);
    }
    login(username, pass);
} else if (command === 'calibrate') {
    const spaceIdx = args.indexOf('--space');
    const typeIdx = args.indexOf('--type');
    const payloadIdx = args.indexOf('--payload');
    const latIdx = args.indexOf('--lat');
    const lonIdx = args.indexOf('--lon');

    if (spaceIdx === -1) {
        console.log('Usage: node apps/cli/index.js calibrate --space <space_id> [--type <IMAGE|QR|GPS>] [--payload <data>]');
        process.exit(1);
    }

    const spaceId = args[spaceIdx + 1];
    const type = typeIdx !== -1 ? args[typeIdx + 1] : 'IMAGE';
    const payload = payloadIdx !== -1 ? args[payloadIdx + 1] : null;
    const lat = latIdx !== -1 ? args[latIdx + 1] : null;
    const lon = lonIdx !== -1 ? args[lonIdx + 1] : null;

    // Use a token file or env var for auth in real CLI, here using hardcoded or pass arg?
    // For simplicity, let's assume we are authenticated or just pass a hardcoded token for now if login flow implies saving token.
    // The previous login function didn't save token to file.
    // I will modify login to save token to .token file for persistence.
    // But for now, I'll just skip auth check in CLI script or ask user to provide token if I haven't implemented token saving.
    // Actually, I'll implement token saving in login first? No, let's keep it simple.
    // I'll assume `token` variable is available if I merge scope? No, `login` is a function.
    // I will read .token file if exists.

    // Quick fix: asking for token or using a dummy one if server allows (server checks auth).

    const fs = require('fs');
    let token = '';
    try { token = fs.readFileSync('.token', 'utf8').trim(); } catch (e) { console.log('Please login first'); process.exit(1); }

    fetch(`${API_URL}/spatial/anchor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ space_id: spaceId, type, payload, lat, lon })
    })
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed');
            console.log('✅ Anchor Calibrated:', data);
        })
        .catch(e => console.error(e.message));
} else if (command === 'create-space') {
    // P1-1: Create Space
    const nameIdx = args.indexOf('--name');
    const parentIdx = args.indexOf('--parent');
    const latIdx = args.indexOf('--lat');
    const lonIdx = args.indexOf('--lon');

    if (nameIdx === -1) {
        console.log('Usage: node apps/cli/index.js create-space --name <name> [--parent <parent_id>] [--lat <lat>] [--lon <lon>]');
        process.exit(1);
    }

    const name = args[nameIdx + 1];
    const parent = parentIdx !== -1 ? args[parentIdx + 1] : null;
    const lat = latIdx !== -1 ? parseFloat(args[latIdx + 1]) : null;
    const lon = lonIdx !== -1 ? parseFloat(args[lonIdx + 1]) : null;

    const fs = require('fs');
    let token = '';
    try { token = fs.readFileSync('.token', 'utf8').trim(); } catch (e) { console.log('Please login first'); process.exit(1); }

    fetch(`${API_URL}/spatial/space`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name, parent_space_id: parent, lat, lon })
    })
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed');
            console.log('✅ Space Created:', data);
        })
        .catch(e => console.error('❌ Error:', e.message));

} else if (command === 'list-spaces') {
    // P1-2: List Spaces
    const fs = require('fs');
    let token = '';
    try { token = fs.readFileSync('.token', 'utf8').trim(); } catch (e) { console.log('Please login first'); process.exit(1); }

    fetch(`${API_URL}/spatial/spaces`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed');
            console.log('📍 Spaces:');
            data.forEach(space => {
                const parent = space.parent_space ? ` (child of ${space.parent_space.name})` : '';
                const anchors = space._count?.anchors || 0;
                console.log(`  • ${space.name} [${space.space_id}]${parent} - ${anchors} anchors`);
            });
        })
        .catch(e => console.error('❌ Error:', e.message));

} else if (command === 'set-parent-space') {
    // P1-3: Set Parent Space
    const childIdx = args.indexOf('--child');
    const parentIdx = args.indexOf('--parent');

    if (childIdx === -1 || parentIdx === -1) {
        console.log('Usage: node apps/cli/index.js set-parent-space --child <child_id> --parent <parent_id>');
        process.exit(1);
    }

    const childId = args[childIdx + 1];
    const parentId = args[parentIdx + 1];

    const fs = require('fs');
    let token = '';
    try { token = fs.readFileSync('.token', 'utf8').trim(); } catch (e) { console.log('Please login first'); process.exit(1); }

    fetch(`${API_URL}/spatial/space/${childId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ parent_space_id: parentId })
    })
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed');
            console.log('✅ Parent set:', data);
        })
        .catch(e => console.error('❌ Error:', e.message));

} else if (command === 'list-anchors') {
    // P1-4: List Anchors
    const spaceIdx = args.indexOf('--space');

    if (spaceIdx === -1) {
        console.log('Usage: node apps/cli/index.js list-anchors --space <space_id>');
        process.exit(1);
    }

    const spaceId = args[spaceIdx + 1];

    const fs = require('fs');
    let token = '';
    try { token = fs.readFileSync('.token', 'utf8').trim(); } catch (e) { console.log('Please login first'); process.exit(1); }

    fetch(`${API_URL}/spatial/space/${spaceId}/anchors`, {
        headers: { 'Authorization': `Bearer ${token}` }
    })
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed');
            console.log(`📌 Anchors in space ${spaceId}:`);
            data.forEach(anchor => {
                console.log(`  • [${anchor.type}] ${anchor.anchor_id} - payload: ${anchor.payload || 'none'}`);
            });
        })
        .catch(e => console.error('❌ Error:', e.message));

} else if (command === 'update-anchor') {
    // P1-5: Update Anchor
    const idIdx = args.indexOf('--id');
    const payloadIdx = args.indexOf('--payload');
    const typeIdx = args.indexOf('--type');
    const statusIdx = args.indexOf('--status');

    if (idIdx === -1) {
        console.log('Usage: node apps/cli/index.js update-anchor --id <anchor_id> [--payload <data>] [--type <IMAGE|QR|GPS>] [--status <active|archived>]');
        process.exit(1);
    }

    const anchorId = args[idIdx + 1];
    const payload = payloadIdx !== -1 ? args[payloadIdx + 1] : undefined;
    const type = typeIdx !== -1 ? args[typeIdx + 1] : undefined;
    const status = statusIdx !== -1 ? args[statusIdx + 1] : undefined;

    const fs = require('fs');
    let token = '';
    try { token = fs.readFileSync('.token', 'utf8').trim(); } catch (e) { console.log('Please login first'); process.exit(1); }

    fetch(`${API_URL}/spatial/anchor/${anchorId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ payload, type, status })
    })
        .then(async res => {
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed');
            console.log('✅ Anchor Updated:', data);
        })
        .catch(e => console.error('❌ Error:', e.message));

} else {
    console.log('Spatial OS CLI');
    console.log('Commands:');
    console.log('  register        --user <name> --pass <password> [--email <email>]');
    console.log('  login           --user <name> --pass <password>');
    console.log('  calibrate       --space <id> [--type IMAGE|QR|GPS] [--payload <data>]');
    console.log('  create-space    --name <name> [--parent <id>] [--lat <lat>] [--lon <lon>]');
    console.log('  list-spaces');
    console.log('  set-parent-space --child <id> --parent <id>');
    console.log('  list-anchors    --space <id>');
    console.log('  update-anchor   --id <id> [--payload <data>] [--type <type>] [--status <status>]');
    console.log('');
    console.log('Example: node apps/cli/index.js register --user admin --pass 123');
}

