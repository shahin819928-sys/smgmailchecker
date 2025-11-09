// SM Gmail Checker - Main JavaScript File

// DOM Elements
const emailInput = document.getElementById('emailInput');
const emailCount = document.getElementById('emailCount');
const clearBtn = document.getElementById('clearBtn');
const checkBtn = document.getElementById('checkBtn');
const progressSection = document.getElementById('progressSection');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const progressPercent = document.getElementById('progressPercent');
const liveResults = document.getElementById('liveResults');
const dieResults = document.getElementById('dieResults');
const liveCount = document.getElementById('liveCount');
const dieCount = document.getElementById('dieCount');
const copyLive = document.getElementById('copyLive');
const copyDie = document.getElementById('copyDie');
const downloadLive = document.getElementById('downloadLive');
const downloadDie = document.getElementById('downloadDie');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    console.log('SM Gmail Checker loaded successfully!');
    updateEmailCount();
    updateCounts();
});

// Update email count in real-time
emailInput.addEventListener('input', updateEmailCount);

function updateEmailCount() {
    const emails = emailInput.value.split('\n').filter(email => email.trim());
    emailCount.textContent = emails.length;
}

// Clear all inputs and results
clearBtn.addEventListener('click', () => {
    emailInput.value = '';
    liveResults.value = '';
    dieResults.value = '';
    updateEmailCount();
    updateCounts();
    progressSection.classList.add('hidden');
    showNotification('All inputs cleared!', 'blue');
});

// Copy functionality
copyLive.addEventListener('click', () => {
    if (liveResults.value.trim()) {
        navigator.clipboard.writeText(liveResults.value).then(() => {
            showNotification('Live emails copied to clipboard!', 'green');
        });
    } else {
        showNotification('No live emails to copy!', 'red');
    }
});

copyDie.addEventListener('click', () => {
    if (dieResults.value.trim()) {
        navigator.clipboard.writeText(dieResults.value).then(() => {
            showNotification('Invalid emails copied to clipboard!', 'red');
        });
    } else {
        showNotification('No invalid emails to copy!', 'red');
    }
});

// Download functionality
downloadLive.addEventListener('click', () => {
    if (liveResults.value.trim()) {
        downloadResults('live_emails.txt', liveResults.value);
    } else {
        showNotification('No live emails to download!', 'red');
    }
});

downloadDie.addEventListener('click', () => {
    if (dieResults.value.trim()) {
        downloadResults('invalid_emails.txt', dieResults.value);
    } else {
        showNotification('No invalid emails to download!', 'red');
    }
});

function downloadResults(filename, content) {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification('File downloaded successfully!', 'blue');
}

// Email validation function
function isValidGmail(email) {
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    return gmailRegex.test(email.trim());
}

// Simulate email checking (for demo purposes)
function simulateEmailCheck(email) {
    return new Promise((resolve) => {
        // Simulate API call delay
        const delay = Math.random() * 1000 + 500;
        
        setTimeout(() => {
            // Simulate validation logic
            const isValid = Math.random() > 0.3; // 70% valid, 30% invalid
            
            resolve({
                email: email,
                valid: isValid,
                message: isValid ? 'Valid Gmail account' : 'Invalid email address',
                timestamp: new Date().toISOString()
            });
        }, delay);
    });
}

// Main email checking function
checkBtn.addEventListener('click', async () => {
    const emails = emailInput.value.split('\n').filter(email => email.trim());
    
    if (emails.length === 0) {
        showNotification('Please enter some email addresses!', 'red');
        return;
    }

    if (emails.length > 1000) {
        showNotification('Please enter maximum 1000 emails at a time!', 'red');
        return;
    }

    // Reset and prepare UI
    liveResults.value = '';
    dieResults.value = '';
    progressSection.classList.remove('hidden');
    checkBtn.disabled = true;
    checkBtn.innerHTML = '<i class="fas fa-spinner spinner mr-2"></i>CHECKING...';

    let processed = 0;
    let validCount = 0;
    let invalidCount = 0;

    try {
        for (let email of emails) {
            if (!email.trim()) continue;

            const result = await simulateEmailCheck(email);
            
            if (result.valid) {
                liveResults.value += email + '\n';
                validCount++;
            } else {
                dieResults.value += email + '\n';
                invalidCount++;
            }

            // Update progress
            processed++;
            const progress = (processed / emails.length) * 100;
            progressBar.style.width = `${progress}%`;
            progressPercent.textContent = `${Math.round(progress)}%`;
            progressText.textContent = `Processed ${processed} of ${emails.length} emails`;
            
            updateCounts();
        }

        // Final update
        progressText.textContent = `Completed! ${validCount} valid, ${invalidCount} invalid emails found`;
        showNotification(`Email checking completed! Found ${validCount} valid emails.`, 'green');
        
    } catch (error) {
        console.error('Error during email checking:', error);
        showNotification('An error occurred during email checking!', 'red');
    } finally {
        checkBtn.disabled = false;
        checkBtn.innerHTML = '<i class="fas fa-play mr-2"></i>START CHECKING';
    }
});

// Update counter displays
function updateCounts() {
    const liveEmails = liveResults.value.split('\n').filter(email => email.trim());
    const dieEmails = dieResults.value.split('\n').filter(email => email.trim());
    liveCount.textContent = liveEmails.length;
    dieCount.textContent = dieEmails.length;
}

// Notification system
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    // Create new notification
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Set styles based on type
    const styles = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-yellow-500',
        info: 'bg-blue-500'
    };
    
    notification.classList.add(styles[type] || styles.info);
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Remove after 4 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 4000);
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl + Enter to start checking
    if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        checkBtn.click();
    }
    
    // Escape to clear
    if (e.key === 'Escape') {
        clearBtn.click();
    }
});

// Auto-save functionality (optional)
let autoSaveTimer;
emailInput.addEventListener('input', () => {
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
        localStorage.setItem('savedEmails', emailInput.value);
    }, 1000);
});

// Load saved emails on page load
window.addEventListener('load', () => {
    const savedEmails = localStorage.getItem('savedEmails');
    if (savedEmails) {
        emailInput.value = savedEmails;
        updateEmailCount();
    }
});