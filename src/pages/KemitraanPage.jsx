import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { Link } from 'react-router-dom';
import BreadcrumbNav from '../components/BreadcrumbNav.jsx';
import MitraSection from '../components/MitraSection.jsx';
import PageBanner from '../components/PageBanner.jsx';
import { useSiteTexts } from '../context/useSiteTexts.js';

function KemitraanPage() {
  const { partnership } = useSiteTexts();

  const partnershipPrograms = [
    { title: partnership.program1Title, description: partnership.program1Description },
    { title: partnership.program2Title, description: partnership.program2Description },
    { title: partnership.program3Title, description: partnership.program3Description },
  ];

  return (
    <>
      <PageBanner pageKey="partnership" alt={partnership.pageTitle} />

      <div className="pt-4 pb-3">
        <BreadcrumbNav items={[{ label: 'Home', to: '/' }, { label: 'Kemitraan' }]} />

        <div className="mb-4">
          <h1 className="edu-h1 mb-1">{partnership.pageTitle}</h1>
          <p className="edu-section-subtitle mb-0">{partnership.pageSubtitle}</p>
        </div>

        <h2 className="visually-hidden">Pilihan Program Kemitraan</h2>
        <Row className="g-4 mb-5">
          {partnershipPrograms.map((item, idx) => (
            <Col md={4} key={idx}>
              <Card className="h-100 edu-surface-card">
                <Card.Body className="p-4">
                  <h3 className="edu-card-title mb-2">{item.title}</h3>
                  <p className="edu-card-desc mb-0">{item.description}</p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <MitraSection />

        <Card className="edu-surface-soft">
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
    </>
  );
}

export default KemitraanPage;
