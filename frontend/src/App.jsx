import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [user, setUser] = useState(
    JSON.parse(sessionStorage.getItem('employee') || 'null')
  );
  const [token, setToken] = useState(sessionStorage.getItem('token'));
  const [page, setPage] = useState('Dashboard');
  const [checklists, setChecklists] = useState([]);
  const [resources, setResources] = useState([]);
  const [error, setError] = useState('');

  const API = import.meta.env.VITE_API_URL || 'https://employee-onboarding-assistant-xt7d.onrender.com/api';

  // Clean up any old persistent localStorage session from earlier logins
  useEffect(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('employee');
  }, []);

  const login = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Login failed');

      sessionStorage.setItem('token', data.token);
      sessionStorage.setItem('employee', JSON.stringify(data.employee));

      setToken(data.token);
      setUser(data.employee);
      loadData(data.token);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadData = async (authToken = token) => {
    try {
      const headers = { Authorization: `Bearer ${authToken}` };

      const [checklistResponse, resourceResponse] = await Promise.all([
        fetch(`${API}/checklists`, { headers }),
        fetch(`${API}/resources`, { headers })
      ]);

      if (checklistResponse.ok) {
        setChecklists(await checklistResponse.json());
      }

      if (resourceResponse.ok) {
        setResources(await resourceResponse.json());
      }
    } catch (err) {
      console.log('Could not load data:', err);
    }
  };

  const updateTask = async (checklistId, taskId, completed) => {
    try {
      const response = await fetch(
        `${API}/checklists/${checklistId}/tasks/${taskId}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ completed })
        }
      );

      if (!response.ok) {
        const data = await response.json();
        alert(data.message || 'Could not update task');
        return;
      }

      loadData();
    } catch {
      alert('Could not connect to the server');
    }
  };

  useEffect(() => {
    if (token) {
      loadData(token);
    }
  }, [token]);

  const logout = () => {
    sessionStorage.clear();
    localStorage.clear();
    setUser(null);
    setToken(null);
    setChecklists([]);
    setResources([]);
    setPage('Dashboard');
  };

  if (!user) {
    return (
      <div className="login-page">
        <form className="login-card" onSubmit={login}>
          <h1>Welcome Back!</h1>
          <p>Employee Onboarding Assistant</p>

          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="error">{error}</p>}

          <button type="submit">Login</button>
        </form>
      </div>
    );
  }

  const totalTasks = checklists.reduce(
    (total, item) => total + (item.tasks?.length || 0), 0
  );

  const completedTasks = checklists.reduce(
    (total, item) =>
      total + (item.tasks?.filter(task => task.completed).length || 0), 0
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Onboard<span>Ease</span></h2>
        <p className="menu-title">MENU</p>

        {['Dashboard', 'Checklists', 'Resources'].map(item => (
          <button
            key={item}
            className={page === item ? 'active' : ''}
            onClick={() => setPage(item)}
          >
            {item}
          </button>
        ))}

        <button className="logout" onClick={logout}>Logout</button>
      </aside>

      <main className="main">
        <header>
          <div>
            <h2>{page}</h2>
            <p>Welcome, {user.name}!</p>
          </div>
          <div className="profile">{user.role}</div>
        </header>

        {page === 'Dashboard' && (
          <>
            <h1>Dashboard Overview</h1>
            <p>Here's your onboarding progress.</p>

            <div className="cards">
              <div className="card">
                <h3>Total Checklists</h3>
                <h1>{checklists.length}</h1>
              </div>

              <div className="card">
                <h3>Total Tasks</h3>
                <h1>{totalTasks}</h1>
              </div>

              <div className="card">
                <h3>Completed Tasks</h3>
                <h1>{completedTasks}</h1>
              </div>

              <div className="card">
                <h3>Resources</h3>
                <h1>{resources.length}</h1>
              </div>
            </div>

            <h2>My Onboarding Progress</h2>
            <p>
              {totalTasks === 0
                ? 'No tasks available yet.'
                : `${Math.round((completedTasks / totalTasks) * 100)}% completed`}
            </p>
          </>
        )}

        {page === 'Checklists' && (
          <>
            <h1>Onboarding Checklists</h1>

            {checklists.length === 0 && <p>No checklists available.</p>}

            {checklists.map(item => (
              <div className="content-card" key={item._id}>
                <h2>{item.title}</h2>
                <p>{item.description}</p>

                {item.tasks?.map(task => (
                  <label className="task" key={task._id}>
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={(e) =>
                        updateTask(item._id, task._id, e.target.checked)
                      }
                    />
                    {task.taskName}
                  </label>
                ))}
              </div>
            ))}
          </>
        )}

        {page === 'Resources' && (
          <>
            <h1>Learning Resources</h1>

            {resources.length === 0 && <p>No resources available.</p>}

            {resources.map(resource => (
              <div className="content-card" key={resource._id}>
                <h2>{resource.title}</h2>
                <p>{resource.description}</p>
                {resource.fileUrl && (
                  <a href={resource.fileUrl} target="_blank" rel="noreferrer">
                    View Resource
                  </a>
                )}
              </div>
            ))}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
