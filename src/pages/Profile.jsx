import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { useNavigate } from 'react-router-dom';

function Profile() {
  const [profile, setProfile] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate('/login');
          return;
        }
        setUser(user);

        let { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          const { data: newProfile, error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: user.id,
              full_name: user.user_metadata?.full_name || user.email.split('@')[0],
            })
            .select()
            .single();

          if (insertError) throw insertError;
          data = newProfile;
        }

        setProfile(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('خطأ في تسجيل الخروج:', error);
    } else {
      navigate('/login');
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
        <div className="spinner-border text-primary" role="status" style={{ width: '4rem', height: '4rem' }}>
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger text-center" role="alert">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8 col-xl-7">
          {/* الكارت الرئيسي */}
          <div className="card shadow-lg border-0 rounded-4 overflow-hidden">
            {/* الهيدر */}
            <div className="card-header bg-gradient-primary text-white text-center py-5 position-relative">
              <div className="position-absolute top-100 start-50 translate-middle">
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="صورة الملف الشخصي"
                    className="rounded-circle border border-5 border-white shadow-lg"
                    style={{ width: '140px', height: '140px', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    className="rounded-circle bg-white d-flex align-items-center justify-content-center shadow-lg"
                    style={{ width: '140px', height: '140px' }}
                  >
                    <span className="fs-1 fw-bold text-primary">
                      {profile?.full_name?.charAt(0)?.toUpperCase() || '?'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* المحتوى */}
            <div className="card-body p-5 text-center">
              <h2 className="card-title mb-3 fw-bold text-dark">
                {profile?.full_name || 'المستخدم'}
              </h2>

              <p className="text-muted mb-4">
                {user?.email}
              </p>

              {/* معلومات إضافية */}
              <div className="row g-4 mb-5">
                <div className="col-md-6">
                  <div className="card bg-light border-0 h-100">
                    <div className="card-body">
                      <h5 className="card-title text-primary">تاريخ الانضمام</h5>
                      <p className="card-text fs-5">
                        {new Date(profile?.created_at || Date.now()).toLocaleDateString('ar-EG', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                {/* يمكن إضافة كروت أخرى */}
              </div>

              {/* الأزرار */}
              <div className="d-grid gap-3 d-sm-flex justify-content-sm-center">
                <button
                  className="btn btn-primary btn-lg px-5"
                  onClick={() => navigate('/edit-profile')}
                >
                  <i className="bi bi-pencil-square me-2"></i>
                  تعديل الملف الشخصي
                </button>

                <button
                  className="btn btn-outline-danger btn-lg px-5"
                  onClick={handleLogout}
                >
                  <i className="bi bi-box-arrow-right me-2"></i>
                  تسجيل الخروج
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;