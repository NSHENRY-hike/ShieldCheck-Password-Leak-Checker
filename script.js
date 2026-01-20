
function updateStrength() {
    const pass = document.getElementById('passwordInput').value;
    const bar = document.getElementById('strengthBar');
    let strength = 0;
    
    if (pass.length > 7) strength += 25;
    if (/[A-Z]/.test(pass)) strength += 25;
    if (/[0-9]/.test(pass)) strength += 25;
    if (/[^A-Za-z0-9]/.test(pass)) strength += 25;

    bar.style.width = strength + '%';
    
   
    if (strength <= 25) bar.style.backgroundColor = '#ef4444'; 
    else if (strength <= 50) bar.style.backgroundColor = '#f59e0b'; 
    else if (strength <= 75) bar.style.backgroundColor = '#3b82f6'; 
    else bar.style.backgroundColor = '#22c55e'; 
}


async function checkLeak() {
    const password = document.getElementById('passwordInput').value;
    const resultDiv = document.getElementById('result');
    
    if (!password) return;

    resultDiv.style.display = 'block';
    resultDiv.innerHTML = "🔍 Scanning databases...";
    resultDiv.className = "";

   
    const hash = CryptoJS.SHA1(password).toString().toUpperCase();
    const prefix = hash.substring(0, 5);
    const suffix = hash.substring(5);

    try {
        
        const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
        const data = await response.text();
        
      
        const lines = data.split('\n');
        let count = 0;
        
        for (let line of lines) {
            const [returnedSuffix, leakCount] = line.split(':');
            if (returnedSuffix.trim() === suffix) {
                count = parseInt(leakCount);
                break;
            }
        }

        if (count > 0) {
            resultDiv.className = "is-leaked";
            resultDiv.innerHTML = `⚠️ <b>Vulnerable!</b> Found in <b>${count.toLocaleString()}</b> breaches.`;
        } else {
            resultDiv.className = "is-safe";
            resultDiv.innerHTML = `✅ <b>Secure!</b> This password was not found in any leaks.`;
        }
    } catch (error) {
        resultDiv.innerHTML = "Error connecting to the security server.";
    }
}