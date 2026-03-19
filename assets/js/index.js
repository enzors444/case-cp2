const state = {
  transactions: JSON.parse(localStorage.getItem('cp2:transactions')) || [],
  type: null,
};

const elements = {
  tableBody: document.getElementById('transactions-table'),
  incomeValue: document.getElementById('income-value'),
  expenseValue: document.getElementById('expense-value'),
  balanceValue: document.getElementById('balance-value'),
  modal: document.getElementById('transaction-modal'),
  openModalBtn: document.getElementById('new-btn'),
  closeBtn: document.getElementById('close-btn'),
  form: document.getElementById('transaction-form'),
  incomeBtn: document.getElementById('income-btn'),
  expenseBtn: document.getElementById('expense-btn'),
  searchInput: document.getElementById('search-input'),
  searchBtn: document.getElementById('search-btn'),
  descriptionInput: document.getElementById('description-input'),
  amountInput: document.getElementById('amount-input'),
  categoryInput: document.getElementById('category-input'),
};

const formatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

function createRow(tx) {
  const tr = document.createElement('tr');
  tr.classList.add('transaction-row');

  const tdDescription = document.createElement('td');
  tdDescription.textContent = tx.description;

  const tdAmount = document.createElement('td');
  tdAmount.textContent = formatter.format(tx.amount);
  tdAmount.classList.add(tx.amount < 0 ? 'negative' : 'positive');

  const tdCategory = document.createElement('td');
  tdCategory.textContent = tx.category;

  const tdDate = document.createElement('td');
  tdDate.textContent = tx.date;

  tr.append(tdDescription, tdAmount, tdCategory, tdDate);
  return tr;
}

function renderTransactions(list = state.transactions) { 
  if (!elements.tableBody) return;

  elements.tableBody.innerHTML = '';

  if (list.length === 0) {
    elements.tableBody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center;">
          Nenhuma transação encontrada
        </td>
      </tr>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  list.forEach(tx => fragment.appendChild(createRow(tx)));
  elements.tableBody.appendChild(fragment);
}

function calculateSummary() {
  const income  = state.transactions 
    .filter(tx => tx.type === 'income')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const expense = state.transactions
    .filter(tx => tx.type === 'expense')
    .reduce((acc, tx) => acc + tx.amount, 0);

  const balance = income + expense;

  elements.incomeValue.textContent  = formatter.format(income);
  elements.expenseValue.textContent = formatter.format(Math.abs(expense));
  elements.balanceValue.textContent = formatter.format(balance);
}

function updateData() {
  renderTransactions();
  calculateSummary();
  localStorage.setItem('cp2:transactions', JSON.stringify(state.transactions)); 
}

function resetModal() {
  elements.expenseBtn.classList.remove('active');
  elements.incomeBtn.classList.remove('active');
  state.type = null;
  elements.modal.classList.remove('active');
  elements.form.reset();
}

elements.openModalBtn.addEventListener('click', () => {
  resetModal();
  elements.modal.classList.add('active');
});

elements.closeBtn.addEventListener('click', resetModal); 
elements.incomeBtn.addEventListener('click', () => {
  elements.incomeBtn.classList.add('active');
  elements.expenseBtn.classList.remove('active');
  state.type = 'income'; 
});

elements.expenseBtn.addEventListener('click', () => {
  elements.expenseBtn.classList.add('active');
  elements.incomeBtn.classList.remove('active');
  state.type = 'expense'; 
});


elements.form.addEventListener('submit', (e) => {
  e.preventDefault();

  const description = elements.descriptionInput.value;
  const category = elements.categoryInput.value;
  let amount = parseFloat(elements.amountInput.value.replace(',', '.'));
  const date = new Date().toLocaleDateString('pt-BR');

  if (!description || !category) {
    alert('Preencha todos os campos!');
    return;
  }

  if (isNaN(amount) || amount <= 0) {
    alert('Valor inválido!');
    return;
  }

  if (state.type === null) {
    alert('Selecione o tipo da transação!');
    return;
  }

  if (state.type === 'expense') {
    amount = -Math.abs(amount);
  }

  state.transactions.push({
    id: crypto.randomUUID(),
    description,
    amount,
    category,
    date,
    type: state.type,
  });

  updateData();
  resetModal();
});

function searchTransactions() {
  const query = elements.searchInput.value.toLowerCase();

  const filtered = state.transactions.filter(tx =>
    tx.description.toLowerCase().includes(query) ||
    tx.category.toLowerCase().includes(query)
  );

  renderTransactions(filtered);
}

elements.searchInput.addEventListener('input', searchTransactions);
elements.searchBtn.addEventListener('click', searchTransactions);

document.addEventListener('DOMContentLoaded', updateData);