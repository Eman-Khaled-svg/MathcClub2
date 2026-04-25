import { useParams, useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import videos from '../data/videos';
import colleges from '../data/collages';

// =======================
// تجهيز البيانات
// =======================
const ALL_VIDEOS = {};
videos.forEach(v => {
  const college = colleges.find(c => c.id === v.collegeId);
  const department = college?.departments.find(d => d.id === v.departmentId);

  ALL_VIDEOS[v.id] = {
    id: v.id,
    college_id: v.collegeId,
    college_name: college?.name || 'كلية',
    department_id: v.departmentId,
    department_name: department?.name || 'قسم',
    department_color: department?.color || '#6c757d',
    title: v.title,
    duration: v.duration,
    video_url: v.videoUrl,
    pdf_url: v.pdfUrl,
    instructor: v.instructor,
    thumbnail: v.thumbnail,
    views: v.views || 0,
    description: v.description || ''
  };
});

function Video() {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('about');

  const videoIdNum = parseInt(videoId, 10);
  const video = ALL_VIDEOS[videoIdNum];

  if (!video) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
        <div className="text-center">
          <h3>الفيديو غير موجود 😢</h3>
          <button className="btn btn-primary mt-3" onClick={() => navigate(-1)}>رجوع</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-light">
      <div className="container py-4">

        {/* Breadcrumb */}
        <nav className="mb-4">
          <ol className="breadcrumb bg-transparent p-0">
            <li className="breadcrumb-item">
              <Link to="/" className="text-decoration-none text-primary">الرئيسية</Link>
            </li> 
            /
            <li className="breadcrumb-item">
              <Link to={`/college/${video.college_id}`} className="text-decoration-none text-primary">
                {video.college_name}
              </Link>
            </li>
            <li className="breadcrumb-item active">{video.title}</li>
          </ol>
        </nav>

        <div className="row g-4">

          {/* Main */}
          <div className="col-lg-8">

            {/* Video */}
            <div className="card shadow-sm border-0 mb-4" style={{ borderRadius: 14 }}>
              <div className="ratio ratio-16x9 bg-dark">
                <iframe src={video.video_url} allowFullScreen title={video.title}></iframe>
              </div>
            </div>

            {/* Title */}
            <div className="card shadow-sm border-0 mb-4" style={{ borderRadius: 14 }}>
              <div className="card-body p-4">
                <span className="badge mb-2" style={{ background: video.department_color }}>
                  {video.department_name}
                </span>
                <h4 className="fw-bold">{video.title}</h4>
                <div className="text-muted small">
                  👨‍🏫 {video.instructor} • ⏱ {video.duration}
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="card shadow-sm border-0" style={{ borderRadius: 14 }}>
              <div className="card-header bg-white">
                <div className="d-flex gap-2">

                  {['about', 'playlist', 'pdf'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className="btn btn-sm fw-bold px-4"
                      style={{
                        background: activeTab === tab ? video.department_color : '#ececec',
                        color: activeTab === tab ? '#fff' : '#555',
                        borderRadius: 20
                      }}
                    >
                      {tab === 'about'
                        ? 'عن الدرس'
                        : tab === 'playlist'
                          ? 'دروس المادة'
                          : 'PDF'}
                    </button>
                  ))}

                </div>
              </div>

              <div className="card-body p-4">

                {/* About */}
                {activeTab === 'about' && (
                  <p className="text-muted">
                    {video.description || 'لا يوجد وصف لهذا الدرس'}
                  </p>
                )}

                {/* Playlist */}
                {activeTab === 'playlist' && (
                  <div className="list-group">
                    {Object.values(ALL_VIDEOS)
                      .filter(v => v.department_id === video.department_id)
                      .map(v => (
                        <Link
                          key={v.id}
                          to={`/video/${v.id}`}
                          className="list-group-item d-flex justify-content-between"
                          style={{
                            borderRight: v.id === video.id ? `3px solid ${video.department_color}` : '',
                            background: v.id === video.id ? '#f8f8ff' : ''
                          }}
                        >
                          <span>{v.title}</span>
                          <span className="text-muted small">{v.duration}</span>
                        </Link>
                      ))}
                  </div>
                )}

                {/* PDF */}
                {activeTab === 'pdf' && (
  <div>

    {video.pdf_url ? (
      <div className="card border-0 shadow-sm" style={{ borderRadius: 14 }}>
        
        {/* Viewer */}
        <div className="ratio" style={{ height: '70vh' }}>
          <iframe
            src={video.pdf_url}
            title="PDF Viewer"
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              borderRadius: 14
            }}
          />
        </div>

        {/* Actions */}
        <div className="p-3 d-flex gap-2">
          <a
            href={video.pdf_url}
            target="_blank"
            rel="noreferrer"
            className="btn btn-danger w-100"
            
          >
            📥 تحميل PDF
          </a>
        </div>

      </div>
    ) : (
      <div className="text-center py-5">
        <i className="bi bi-file-earmark-x display-4 text-muted"></i>
        <p className="text-muted mt-3">مفيش PDF للدرس ده 😢</p>
      </div>
    )}

  </div>
)}

              </div>
            </div>

          </div>

          {/* Sidebar */}
          <div className="col-lg-4">
            <div className="card shadow-sm border-0 text-center" style={{ borderRadius: 14 }}>
              <div className="card-body">
                <span className="badge bg-success mb-3"> شاهد</span>
                <p>{video.instructor}</p>
                <p className="text-muted">{video.college_name}</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default Video;