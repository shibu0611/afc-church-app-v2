import { useEffect, useState } from 'react';
import './App.css';

// 🔥 Firebase
import { db } from './firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';

/* ================= CONSTANTS ================= */
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const EXPENSE_CATEGORIES = [
  'Utilities',
  'Property Expenses',
  'Ministry & Church Activities',
  'Staff / Support',
  'Office & Supplies',
  'Others',
];

/* ================= APP ================= */
function formatShortDate(dateValue) {
  if (!dateValue) return '—';

  const d = new Date(dateValue);
  const day = d.getDate();
  const month = d.toLocaleString('en-GB', { month: 'short' });

  let suffix = 'th';
  if (day % 10 === 1 && day !== 11) suffix = 'st';
  else if (day % 10 === 2 && day !== 12) suffix = 'nd';
  else if (day % 10 === 3 && day !== 13) suffix = 'rd';

  return day + suffix + ' ' + month;
}
/* ================= END HELPER ================= */
export default function App() {
  const [activeTab, setActiveTab] = useState('members');
  /* ================= MEMBERS ================= */
  const [members, setMembers] = useState([]);
  const [showMembers, setShowMembers] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  const [memberForm, setMemberForm] = useState({
    gender: '',
    name: '',
    mobile: '',
    dob: '',
    anniversary: '',
    address: '',
  });

  /* ================= EXPENSES ================= */
  const [expenses, setExpenses] = useState([]);
  const [showExpenses, setShowExpenses] = useState(false);

  const [expenseForm, setExpenseForm] = useState({
    amount: '',
    category: '',
    detail: '',
    note: '',
  });
  const [editingExpense, setEditingExpense] = useState(null);

  const loggedUser = 'Shibu'; // TEMP (Auth comes later)

  /* ================= LOAD MEMBERS ================= */
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'members'), (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMembers(list);
    });

    return () => unsub();
  }, []);

  /* ================= LOAD EXPENSES ================= */
  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'expenses'), (snapshot) => {
      const list = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setExpenses(list);
    });

    return () => unsub();
  }, []);

  /* ================= ADD MEMBER ================= */
  const addMember = async () => {
    if (!memberForm.gender) {
      alert('Gender is required');
      return;
    }

    if (!memberForm.name) {
      alert('Name is required');
      return;
    }

    if (!memberForm.dob) {
      alert('Date of Birth is mandatory');
      return;
    }
    const duplicate = !editingMember
      ? members.find(
          (m) =>
            m.name?.toLowerCase() === memberForm.name.toLowerCase() &&
            m.dob === memberForm.dob
        )
      : null;

    if (duplicate) {
      const confirmAdd = window.confirm(
        'A member with the same Name and Date of Birth already exists.\n\nDo you want to add this member anyway?'
      );

      if (!confirmAdd) {
        return;
      }
    }
    if (memberForm.mobile && memberForm.mobile.length !== 10) {
      alert('Mobile number must be exactly 10 digits');
      return;
    }

    if (editingMember) {
      // UPDATE existing member
      await updateDoc(doc(db, 'members', editingMember.id), {
        ...memberForm,
      });
      setEditingMember(null);
    } else {
      // ADD new member
      await addDoc(collection(db, 'members'), {
        ...memberForm,
        createdAt: serverTimestamp(),
      });
    }

    setMemberForm({
      gender: '',
      name: '',
      mobile: '',
      dob: '',
      anniversary: '',
      address: '',
    });
  };
  // 🗑️ DELETE MEMBER
  const deleteMember = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this member?'
    );

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, 'members', id));
    } catch (error) {
      alert('Failed to delete member');
      console.error(error);
    }
  };
  /* ================= ADD EXPENSE ================= */
  const addExpense = async () => {
    if (!expenseForm.amount || !expenseForm.category) {
      alert('Amount and Category are mandatory');
      return;
    }
  
    if (expenseForm.category === 'Others' && !expenseForm.note) {
      alert("Please provide explanation for 'Others'");
      return;
    }
  
    if (editingExpense) {
      // ✅ UPDATE existing expense
      await updateDoc(doc(db, 'expenses', editingExpense.id), {
        amount: Number(expenseForm.amount),
        category: expenseForm.category,
        detail: expenseForm.detail,
        note: expenseForm.note,
      });
  
      setEditingExpense(null);
    } else {
      // ✅ ADD new expense
      await addDoc(collection(db, 'expenses'), {
        amount: Number(expenseForm.amount),
        category: expenseForm.category,
        detail: expenseForm.detail,
        note: expenseForm.note,
        addedBy: loggedUser,
  
        status: 'Pending',
        approvedBy: null,
        rejectedReason: '',
        resubmitAllowed: false,
  
        createdAt: serverTimestamp(),
      });
    }
  
    setExpenseForm({
      amount: '',
      category: '',
      detail: '',
      note: '',
    });
  };
/* ================= UI ================= */
  /* ================= UI ================= */
  return (
    <div className="app-container">
      {/* HEADER */}
      <div className="app-header">
        <div className="header-left">
          <div>
            <div className="church-name">AFC Church</div>
            <div className="tagline">Birth. Build. Bless.</div>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div style={{ display: 'flex', gap: '10px', margin: '12px' }}>
        <button
          onClick={() => setActiveTab('members')}
          style={{
            flex: 1,
            padding: '10px',
            background: activeTab === 'members' ? '#2563eb' : '#e5e7eb',
            color: activeTab === 'members' ? '#fff' : '#000',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
          }}
        >
          Members
        </button>

        <button
          onClick={() => setActiveTab('expenses')}
          style={{
            flex: 1,
            padding: '10px',
            background: activeTab === 'expenses' ? '#2563eb' : '#e5e7eb',
            color: activeTab === 'expenses' ? '#fff' : '#000',
            border: 'none',
            borderRadius: '8px',
            fontWeight: '600',
          }}
        >
          Expenses
        </button>
      </div>

      {/* MEMBERS */}
      {activeTab === 'members' && (
        <div className="section">
          <h2>Members</h2>

          <select
  value={memberForm.gender}
  onChange={(e) =>
    setMemberForm({ ...memberForm, gender: e.target.value })
  }
>
  <option value="">Gender *</option>
  <option>Male</option>
  <option>Female</option>
</select>

<input
  placeholder="Name *"
  value={memberForm.name}
  onChange={(e) =>
    setMemberForm({ ...memberForm, name: e.target.value })
  }
/>

<input
  type="tel"
  placeholder="Mobile Number (10 digits)"
  value={memberForm.mobile}
  onChange={(e) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 10) {
      setMemberForm({ ...memberForm, mobile: value });
    }
  }}
/>

<label style={{ fontSize: '13px', fontWeight: '600' }}>
  Date of Birth <span style={{ color: 'red' }}>*</span>
</label>
<input
  type="date"
  value={memberForm.dob || ''}
  onChange={(e) =>
    setMemberForm({ ...memberForm, dob: e.target.value })
  }
/>

<label style={{ fontSize: '13px', fontWeight: '600', marginTop: '8px', display: 'block' }}>
  Marriage Anniversary (Optional)
</label>
<input
  type="date"
  value={memberForm.anniversary || ''}
  onChange={(e) =>
    setMemberForm({ ...memberForm, anniversary: e.target.value })
  }
/>

<textarea
  placeholder="Address"
  value={memberForm.address}
  onChange={(e) =>
    setMemberForm({ ...memberForm, address: e.target.value })
  }
/>

<button className="primary-btn" onClick={addMember}>
  Add Member
</button>

<div
  className="details-toggle"
  onClick={() => setShowMembers(!showMembers)}
>
  Show Members ▼
</div>

{showMembers && (
  <div style={{ marginTop: '12px', overflowX: 'auto' }}>
    <table className="members-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Gender</th>
          <th>Mobile</th>
          <th>Date of Birth</th>
          <th>Anniversary</th>
          <th>Address</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {members.map((m) => (
          <tr key={m.id}>
            <td>{m.name}</td>
            <td>{m.gender}</td>
            <td>{m.mobile || '—'}</td>
            <td>{formatShortDate(m.dob)}</td>
            <td>{formatShortDate(m.anniversary)}</td>
            <td>{m.address || '—'}</td>
            <td>
              <div className="action-buttons">
                <button
                  className="btn-edit"
                  onClick={() => {
                    setEditingMember(m);
                    setMemberForm(m);
                  }}
                >
                  Edit
                </button>
                <button
                  className="btn-delete"
                  onClick={() => deleteMember(m.id)}
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}
        </div>
      )}

      {/* EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="section">
          <h2>Expenses</h2>

          <input
  placeholder="Amount *"
  value={expenseForm.amount}
  onChange={(e) =>
    setExpenseForm({ ...expenseForm, amount: e.target.value })
  }
/>

<select
  value={expenseForm.category}
  onChange={(e) =>
    setExpenseForm({ ...expenseForm, category: e.target.value })
  }
>
  <option value="">Select Category *</option>
  {EXPENSE_CATEGORIES.map((c) => (
    <option key={c}>{c}</option>
  ))}
</select>

<input
  placeholder="Expense Detail"
  value={expenseForm.detail}
  onChange={(e) =>
    setExpenseForm({ ...expenseForm, detail: e.target.value })
  }
/>

<input
  placeholder={
    expenseForm.category === 'Others'
      ? 'Explanation required *'
      : 'Note (optional)'
  }
  value={expenseForm.note}
  onChange={(e) =>
    setExpenseForm({ ...expenseForm, note: e.target.value })
  }
/>

<button className="primary-btn" onClick={addExpense}>
  Add Expense
</button>

<div
  className="details-toggle"
  onClick={() => setShowExpenses(!showExpenses)}
>
  Show Expenses ▼
</div>

{showExpenses && (
  <div style={{ marginTop: '12px', overflowX: 'auto' }}>
    <table className="members-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Amount</th>
          <th>Category</th>
          <th>Detail</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((e) => (
          <tr key={e.id}>
            <td>{formatShortDate(e.createdAt?.toDate?.())}</td>
            <td>₹{e.amount}</td>
            <td>{e.category}</td>
            <td>{e.detail || '—'}</td>
            <td>{e.status || 'Pending'}</td>
            <td>
              <div className="action-buttons">
                <button
                  className="btn-edit"
                  onClick={() => {
                    setEditingExpense(e);
                    setExpenseForm(e);
                  }}
                >
                  Edit
                </button>
                <button
                  className="btn-delete"
                  onClick={() => deleteDoc(doc(db, 'expenses', e.id))}
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}
        </div>
      )}
    </div>
  );
}
