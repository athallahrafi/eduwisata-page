import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import Row from 'react-bootstrap/Row';
import { Link } from 'react-router-dom';
import BreadcrumbNav from '../components/BreadcrumbNav.jsx';
import InstagramSection from '../components/InstagramSection.jsx';
import PageBanner from '../components/PageBanner.jsx';
import { useSiteTexts } from '../context/useSiteTexts.js';

function TentangPage() {
  const { about } = useSiteTexts();

  const pillars = [
    { title: about.pillar1Title, description: about.pillar1Description },
    { title: about.pillar2Title, description: about.pillar2Description },
    { title: about.pillar3Title, description: about.pillar3Description },
  ];

  return (
    <>
      <PageBanner pageKey="about" alt={about.pageTitle} />

      <div className="pt-4 pb-3">
        <BreadcrumbNav items={[{ label: 'Home', to: '/' }, { label: 'Tentang' }]} />

        <div className="mb-4">
          <h1 className="edu-h1 mb-1">{about.pageTitle}</h1>
          <p className="edu-section-subtitle mb-0">{about.pageSubtitle}</p>
        </div>

        <Card className="edu-surface-card mb-4">
          <Card.Body className="p-4 p-md-5">
            <div className="edu-prose">
              <h2 className="edu-h2-content mb-3">{about.profileHeading}</h2>
              <p>{about.profileParagraph1}</p>
              <p className="mb-0">{about.profileParagraph2}</p>
            </div>
          </Card.Body>
        </Card>

        <h2 className="visually-hidden">Pilar Program Eduwisata</h2>
        <Row className="g-4 mb-4">
          {pillars.map((pillar, idx) => (
            <Col md={4} key={idx}>
              <Card className="h-100 edu-surface-soft">
                <Card.Body className="p-4">
                  <h3 className="edu-card-title mb-2">{pillar.title}</h3>
                  <p className="edu-card-desc mb-0">{pillar.description}</p>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>

        <div className="d-flex flex-wrap justify-content-start gap-2">
          <Button as={Link} to="/produk" className="btn-edu-cta">
            Lihat Paket &amp; Produk
          </Button>
          <Button as={Link} to="/kemitraan" className="btn-edu-outline">
            Informasi Kemitraan
          </Button>
        </div>

        <InstagramSection limit={5} />
      </div>
    </>
  );
}

export default TentangPage;
