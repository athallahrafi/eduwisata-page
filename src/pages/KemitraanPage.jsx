import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { Link } from 'react-router-dom';
import PageCover from '../components/PageCover.jsx';
import { useSiteTexts } from '../context/useSiteTexts.js';

function KemitraanPage() {
  const { partnership } = useSiteTexts();

  const partnershipPrograms = [
    { title: partnership.program1Title, description: partnership.program1Description },
    { title: partnership.program2Title, description: partnership.program2Description },
    { title: partnership.program3Title, description: partnership.program3Description },
  ];

  return (
    <div className="pb-3">
      <PageCover pageKey="partnership" alt={partnership.pageTitle} />
      <div className="mb-4">
        <h1 className="edu-h1 mb-2">{partnership.pageTitle}</h1>
        <p className="edu-section-subtitle mb-0">{partnership.pageSubtitle}</p>
      </div>

      <h2 className="visually-hidden">Pilihan Program Kemitraan</h2>
      <Row className="g-4 mb-4">
        {partnershipPrograms.map((item, idx) => (
          <Col md={4} key={idx}>
            <Card className="h-100 shadow-sm edu-surface-card">
              <Card.Body className="p-4">
                <h3 className="edu-card-title mb-2">{item.title}</h3>
                <p className="edu-card-desc mb-0">{item.description}</p>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Card className="shadow-sm edu-surface-soft">
        <Card.Body className="p-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h2 className="edu-h2-sm mb-1">{partnership.ctaTitle}</h2>
            <p className="edu-section-subtitle mb-0">{partnership.ctaDescription}</p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Button as={Link} to="/alamat" className="btn-edu-cta">
              Lihat Kontak &amp; Alamat
            </Button>
            <Button as={Link} to="/produk" className="btn-edu-outline">
              Lihat Daftar Paket
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}

export default KemitraanPage;
