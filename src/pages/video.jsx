import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabaseClient';
import { loadStripe } from '@stripe/stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

function Video() {
  const { courseId } = useParams(); // لازم يكون في الـ URL: /video/:courseId
  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('video');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourseAndEnrollment = async () => {
      // حماية أولية لو مفيش courseId
      if (!courseId || courseId === 'undefined') {
        setError('معرف الكورس غير موجود في الرابط');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // 1. جيب بيانات الكورس
        const { data: courseData, error: courseError } = await supabase
          .from('courses')
          .select('*')
          .eq('id', courseId)
          .single();

        if (courseError) throw courseError;
        if (!courseData) throw new Error('الكورس غير موجود');

        setCourse(courseData);

        // 2. التحقق من الاشتراك (لو مسجل دخول)
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: enrollment } = await supabase
            .from('user_courses')
            .select('id')
            .eq('user_id', user.id)
            .eq('course_id', courseId)
            .maybeSingle();

          setIsEnrolled(!!enrollment || courseData.is_free);
        } else {
          setIsEnrolled(courseData.is_free); // لو مش مسجل دخول، بس لو مجاني يفتح
        }
      } catch (err) {
        console.error('خطأ في جلب الكورس:', err);
        setError(err.message || 'حدث خطأ أثناء تحميل الكورس');
      } finally {
        setLoading(false);
      }
    };

    fetchCourseAndEnrollment();
  }, [courseId, navigate]);

  const handleBuy = async () => {
    try {
      // لو مش مسجل دخول → يروح للـ login أولاً
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }

      const stripe = await stripePromise;
      const response = await fetch('/api/payment/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${await supabase.auth.getSession().then(s => s.data.session?.access_token)}`,
        },
        body: JSON.stringify({ courseId }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'فشل في إنشاء جلسة الدفع');
      }

      const { id } = await response.json();
      const { error } = await stripe.redirectToCheckout({ sessionId: id });

      if (error) throw error;
    } catch (err) {
      console.error('خطأ في الدفع:', err);
      setError('حدث خطأ أثناء الدفع، جربي لاحقًا');
    }
  };

  if (loading) return <div className="text-center py-10">جاري تحميل الكورس...</div>;
  if (error) return <div className="text-danger text-center py-10">{error}</div>;
  if (!course) return <div className="text-center py-10">الكورس غير موجود</div>;

  const discount = course.original_price ? Math.round((1 - course.price / course.original_price) * 100) : 0;

  return (
    <div className="min-vh-100 bg-light" style={{ fontFamily: 'Arial, sans-serif' }}>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />

      <div className="container py-4">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb bg-transparent p-0 mb-0">
            <li className="breadcrumb-item">
              <a href="/" className="text-decoration-none text-primary">
                <i className="fas fa-home ms-1"></i> الرئيسية
              </a>
            </li>
            <li className="breadcrumb-item">
              <a href={`/college/${course.college_id}`} className="text-decoration-none text-primary">
                {course.college_name}
              </a>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {course.title}
            </li>
          </ol>
        </nav>

        <div className="row g-4">
          {/* Main Content */}
          <div className="col-lg-8">
            {/* Video Player */}
            <div className="card shadow-sm border-0 mb-4">
              <div className="ratio ratio-16x9 bg-dark">
                <iframe
                  src={course.video_url}
                  title={course.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="border-0"
                ></iframe>
              </div>
            </div>

            {/* Course Info */}
            <div className="card shadow-sm border-0 mb-4">
              <div className="card-body p-4">
                <h1 className="h3 fw-bold text-dark mb-3">{course.title}</h1>
                <p className="text-muted">{course.description}</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="card shadow-sm border-0">
              <div className="card-header bg-white border-bottom">
                <ul className="nav nav-tabs card-header-tabs" role="tablist">
                  <li className="nav-item">
                    <button 
                      className={`nav-link ${activeTab === 'video' ? 'active' : ''}`}
                      onClick={() => setActiveTab('video')}
                    >
                      <i className="fas fa-play-circle ms-1"></i>
                      محتوى الدرس
                    </button>
                  </li>
                  {/* ... باقي التبويبات */}
                </ul>
              </div>

              <div className="card-body p-4">
                {/* مثال على تبويب الفيديوهات */}
                {activeTab === 'video' && (
                  <div>
                    <h5 className="fw-bold mb-4">قائمة الفيديوهات</h5>
                    <div className="list-group">
                      {course.materials?.videos?.map((vid, index) => (
                        <div key={vid.id} className="list-group-item d-flex justify-content-between align-items-center">
                          <div>
                            <div className="fw-semibold">{vid.title}</div>
                            <small className="text-muted"><i className="fas fa-clock me-1"></i>{vid.duration}</small>
                          </div>
                          {!isEnrolled && !course.is_free && (
                            <span className="badge bg-secondary"><i className="fas fa-lock"></i></span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {/* ... باقي التبويبات بنفس الطريقة */}
              </div>
            </div>
          </div>

          {/* Sidebar - Price Card */}
          <div className="col-lg-4">
            <div className="card shadow-sm border-0 mb-4 sticky-top" style={{ top: '20px' }}>
              <div className="card-body p-4">
                {course.is_free ? (
                  <span className="badge bg-success fs-4 py-2 px-4">مجاني</span>
                ) : (
                  <div className="text-center mb-4">
                    <span className="display-4 fw-bold text-primary">{course.price}</span>
                    <span className="fs-5 text-muted"> جنيه</span>
                    {course.original_price && (
                      <div>
                        <del>{course.original_price} جنيه</del>
                        <span className="badge bg-danger ms-2">خصم {discount}%</span>
                      </div>
                    )}
                  </div>
                )}

                {isEnrolled ? (
                  <div className="alert alert-success text-center mb-3">
                    <i className="fas fa-check-circle me-2"></i>
                    أنت مسجل في هذا الكورس
                  </div>
                ) : (
                  <button
                    className="btn btn-primary btn-lg w-100 mb-3"
                    onClick={handleBuy}
                  >
                    <i className="fas fa-shopping-cart me-2"></i>
                    {course.is_free ? 'سجل مجاناً' : 'اشترِ الآن'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Video;