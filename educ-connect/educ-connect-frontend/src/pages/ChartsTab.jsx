import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line,
} from 'recharts';

const PIE_COLORS = ['#2563eb', '#16a34a', '#f59e0b', '#ef4444', '#8b5cf6', '#0891b2'];

const MONTHLY_DATA = [
  { mois: 'Sep', commandes: 8,  inscriptions: 24 },
  { mois: 'Oct', commandes: 15, inscriptions: 38 },
  { mois: 'Nov', commandes: 22, inscriptions: 29 },
  { mois: 'Déc', commandes: 12, inscriptions: 15 },
  { mois: 'Jan', commandes: 31, inscriptions: 42 },
  { mois: 'Fév', commandes: 28, inscriptions: 35 },
];

const ChartsTab = ({ stats, schools, orders }) => (
  <div className="adm-charts">
    <div className="adm-chart-row">
      <div className="adm-chart-card">
        <h3 className="adm-chart-title">📍 Établissements par ville</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={stats.byCity} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="ville" tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="écoles" fill="#2563eb" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="adm-chart-card">
        <h3 className="adm-chart-title">🏫 Types d'établissements</h3>
        <ResponsiveContainer width="100%" height={240}>
          <PieChart>
            <Pie
              data={stats.byType}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={85}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {stats.byType?.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>

    <div className="adm-chart-card adm-chart-full">
      <h3 className="adm-chart-title">📈 Activité mensuelle (sept. 2025 – fév. 2026)</h3>
      <p className="adm-chart-sub">Évolution des commandes et inscriptions sur la plateforme</p>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={MONTHLY_DATA} margin={{ top: 5, right: 30, left: -10, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="mois" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="commandes" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} name="Commandes" />
          <Line type="monotone" dataKey="inscriptions" stroke="#16a34a" strokeWidth={2.5} dot={{ r: 4 }} name="Inscriptions" />
        </LineChart>
      </ResponsiveContainer>
    </div>

    <div className="adm-insight-row">
      <div className="adm-insight">
        <span className="adm-insight-icon">🏆</span>
        <div>
          <div className="adm-insight-val">
            {stats.byCity?.reduce((max, c) => c.écoles > max.écoles ? c : max, { ville: '—', écoles: 0 }).ville}
          </div>
          <div className="adm-insight-label">Ville la plus représentée</div>
        </div>
      </div>
      <div className="adm-insight">
        <span className="adm-insight-icon">📊</span>
        <div>
          <div className="adm-insight-val">
            {schools.length > 0 ? (stats.classes / schools.length).toFixed(1) : 0}
          </div>
          <div className="adm-insight-label">Classes par école (moyenne)</div>
        </div>
      </div>
      <div className="adm-insight">
        <span className="adm-insight-icon">💰</span>
        <div>
          <div className="adm-insight-val">
            {orders.length > 0 ? (stats.totalRevenu / orders.length).toLocaleString('fr-FR') : 0} XAF
          </div>
          <div className="adm-insight-label">Panier moyen par commande</div>
        </div>
      </div>
    </div>
  </div>
);

export default ChartsTab;
