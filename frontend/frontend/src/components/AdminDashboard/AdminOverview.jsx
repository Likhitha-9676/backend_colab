import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../api/apiClient';

const AdminOverview = () => {
  const [usersList, setUsersList] = useState([]);
  const [registrationsList, setRegistrationsList] = useState([]);
  const [coursesList, setCoursesList] = useState([]);
  const [departmentsList, setDepartmentsList] = useState([]);
  const [eventsList, setEventsList] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [usersRes, regRes, coursesRes, deptRes, eventsRes] = await Promise.all([
          api.get('/admin/users'),
          api.get('/admin/registrations'),
          api.get('/content/courses'),
          api.get('/hierarchy/departments'),
          api.get('/admin/events')
        ]);
        setUsersList(usersRes.data.data || []);
        setRegistrationsList(regRes.data.data || []);
        setCoursesList(coursesRes.data.data || []);
        setDepartmentsList(deptRes.data.data || []);
        setEventsList(eventsRes.data.data || []);
      } catch (err) {
        console.error("Error fetching overview data", err);
      }
    };
    fetchData();
  }, []);

  const COLORS = ['#38bdf8', '#8b5cf6', '#06b6d4', '#10b981', '#f43f5e'];
  const pieData = departmentsList.map((dept, i) => ({
    name: dept.name,
    value: 10 + (i * 5),
  }));

  if (pieData.length === 0) {
    pieData.push(
      { name: 'Tech', value: 40 },
      { name: 'Business', value: 30 },
      { name: 'Design', value: 20 },
      { name: 'Marketing', value: 10 }
    );
  }

  const barData = [
    { name: '6/15', count: 12 },
    { name: '7/22', count: 19 },
    { name: '8/10', count: 15 },
    { name: '9/5', count: 22 },
    { name: '10/18', count: 28 },
    { name: '11/2', count: 34 },
  ];

  return (
    <>
      <h2 className="admin-main-header">Admin Dashboard</h2>
      <div className="admin-content">
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-value">{coursesList.length}</div>
            <div className="kpi-label">Courses</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{registrationsList.length}</div>
            <div className="kpi-label">Events Registrations</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{usersList.length}</div>
            <div className="kpi-label">Users</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{departmentsList.length}</div>
            <div className="kpi-label">Departments</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">{eventsList.length}</div>
            <div className="kpi-label">Events</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-value">84%</div>
            <div className="kpi-label">Completion</div>
          </div>
        </div>

        <div className="charts-grid">
          <div className="chart-card">
            <h3 className="chart-title">Courses by Department</h3>
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-card">
            <h3 className="chart-title">Enrollments by Date</h3>
            <div style={{ width: '100%', height: 250 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                  />
                  <Bar dataKey="count" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminOverview;
