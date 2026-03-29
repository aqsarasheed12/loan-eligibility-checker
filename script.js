function formatPKR(amount) {
  return 'PKR ' + Math.round(amount).toLocaleString('en-PK');
}

function checkEligibility() {
  const name     = document.getElementById('name').value.trim() || 'Applicant';
  const salary   = parseFloat(document.getElementById('salary').value);
  const expenses = parseFloat(document.getElementById('expenses').value);
  const loan     = parseFloat(document.getElementById('loan').value);
  const period   = parseFloat(document.getElementById('period').value);
  const rate     = parseFloat(document.getElementById('rate').value);

  if (!salary || !expenses || !loan || !period || !rate) {
    shakeCard();
    return;
  }

  const monthlyRate   = rate / 12 / 100;
  const emi           = loan * monthlyRate * Math.pow(1 + monthlyRate, period)
                        / (Math.pow(1 + monthlyRate, period) - 1);
  const disposable    = salary - expenses;
  const dtiRatio      = (emi / disposable) * 100;
  const totalRepay    = emi * period;
  const isEligible    = disposable >= emi * 1.4;

  const score = Math.min(100, Math.max(0, Math.round((disposable / (emi * 1.4)) * 100)));

  const resultCard   = document.getElementById('resultCard');
  const resultIcon   = document.getElementById('resultIcon');
  const resultStatus = document.getElementById('resultStatus');
  const resultName   = document.getElementById('resultName');
  const resultMsg    = document.getElementById('resultMsg');
  const barFill      = document.getElementById('barFill');
  const barPct       = document.getElementById('barPct');

  document.getElementById('emi').textContent        = formatPKR(emi);
  document.getElementById('disposable').textContent = formatPKR(disposable);
  document.getElementById('dti').textContent        = dtiRatio.toFixed(1) + '%';
  document.getElementById('total').textContent      = formatPKR(totalRepay);

  resultCard.classList.remove('visible', 'eligible', 'not-eligible');
  barFill.style.width = '0%';
  barFill.classList.remove('eligible', 'not-eligible');

  setTimeout(() => {
    if (isEligible) {
      resultIcon.textContent   = '✦';
      resultStatus.textContent = 'Eligible';
      resultStatus.className   = 'result-status eligible';
      resultCard.classList.add('eligible');
      barFill.classList.add('eligible');
      resultMsg.textContent = `Congratulations, ${name}! Your disposable income comfortably covers the monthly installment. You meet the standard banking debt-to-income threshold and are likely to qualify for this loan.`;
    } else {
      resultIcon.textContent   = '✕';
      resultStatus.textContent = 'Not Eligible';
      resultStatus.className   = 'result-status not-eligible';
      resultCard.classList.add('not-eligible');
      barFill.classList.add('not-eligible');
      resultMsg.textContent = `${name}, your current disposable income does not meet the minimum required to service this loan. Consider reducing the loan amount, extending the period, or increasing your income before applying.`;
    }

    resultName.textContent = name.toUpperCase() + ' · ' + new Date().toLocaleDateString('en-PK', { day:'numeric', month:'long', year:'numeric' });
    resultCard.classList.add('visible');
    barPct.textContent = score + ' / 100';

    setTimeout(() => {
      barFill.style.width = score + '%';
    }, 300);

    resultCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 80);
}

function shakeCard() {
  const card = document.querySelector('.card');
  card.style.animation = 'none';
  card.offsetHeight;
  card.style.animation = 'shake 0.4s ease';
  setTimeout(() => card.style.animation = '', 400);
}

const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
@keyframes shake {
  0%,100% { transform: translateX(0); }
  20%      { transform: translateX(-8px); }
  40%      { transform: translateX(8px); }
  60%      { transform: translateX(-5px); }
  80%      { transform: translateX(5px); }
}`;
document.head.appendChild(shakeStyle);

document.querySelectorAll('input').forEach(input => {
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') checkEligibility();
  });
});