import React, { useState } from 'react';
import { AppRoute, User } from './types';
import { Landing } from './views/landing/Landing';
import { Layout as AppLayout } from './views/app/Layout';
import { Layout as DashboardLayout } from './views/dashboard/Layout';
import { Login } from './views/auth/Login';
import { authService } from './services/auth';

const App: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>({ section: 'landing' });
  const [user, setUser] = useState<User | null>(null);
  const [totalBookings, setTotalBookings] = useState(0);

  const handleTicketBooked = () => {
    setTotalBookings(prev => prev + 1);
  };

  const handleLoginSuccess = (user: User) => {
    setUser(user);
    if (user.role === 'admin') {
      // Direct admins to the cool new simulation view first
      setRoute({ section: 'dashboard', view: 'simulation' });
    } else {
      setRoute({ section: 'app', view: 'home' });
    }
  };

  const handleNavigate = (newRoute: AppRoute) => {
    // Basic protection - Login Required
    if (newRoute.section === 'app' && !user) {
      setRoute({ section: 'auth', mode: 'login' });
      return;
    }

    // Sign out logic
    if (newRoute.section === 'landing') {
      setUser(null);
    }
    
    setRoute(newRoute);
  };

  // Default Guest User for dashboard demo if accessed directly from landing without login
  const demoUser: User = { id: 'guest', name: 'Guest Observer', email: 'guest@movu.app', role: 'public', points: 0 };

  return (
    <div className="h-[100dvh] w-full bg-slate-900 text-slate-100 font-sans selection:bg-teal-500/30 overflow-hidden">
      
      {/* Route Switcher */}
      <div className="h-full w-full">
        
        {route.section === 'landing' && (
          <Landing onNavigate={handleNavigate} />
        )}

        {route.section === 'auth' && (
          <Login 
            initialMode={route.mode} 
            onLoginSuccess={handleLoginSuccess} 
            onNavigate={handleNavigate}
          />
        )}
        
        {route.section === 'app' && (
          <div className="h-full w-full bg-slate-900">
             {/* If we are in 'app' section, user is guaranteed to be set by handleNavigate logic, 
                 but typescript needs a check or non-null assertion. 
                 Since we redirect above, we can safely render if user exists, else null (transient state) */}
             {user && (
               <AppLayout 
                  user={user} 
                  currentRoute={route} 
                  onNavigate={handleNavigate} 
                  onTicketBooked={handleTicketBooked} 
                />
             )}
          </div>
        )}

        {route.section === 'dashboard' && (
          <DashboardLayout 
            user={user || demoUser} 
            currentRoute={route} 
            onNavigate={handleNavigate} 
            activeTickets={totalBookings}
          />
        )}
      </div>
    </div>
  );
};

export default App;