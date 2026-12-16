import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';
import ListGroup from 'react-bootstrap/ListGroup';
import Row from 'react-bootstrap/Row';
import LokasiMapsSection from '../components/LokasiMapsSection.jsx';
import { useSiteTexts } from '../context/useSiteTexts.js';

function AlamatPage() {
  const { address } = useSiteTexts();

  return (
    <div className="pb-3">
      <LokasiMapsSection />

      <div className="mb-4">
        <h2 className="edu-h2-marketing mb-2">{address.sectionTitle}</h2>
        <p className="edu-section-subtitle mb-0">{address.sectionSubtitle}</p>
      </div>

      <Row className="g-4">
        <Col lg={6}>
          <Card className="h-100 shadow-sm edu-surface-card">
            <Card.Body className="p-4">
              <h3 className="edu-card-title mb-3">Alamat Lengkap</h3>
              <ListGroup variant="flush">
                <ListGroup.Item className="px-0 bg-transparent">
                  <div className="edu-spec-label">Lokasi</div>
                  <div className="edu-card-desc">{address.detailLocation}</div>
                </ListGroup.Item>
                <ListGroup.Item className="px-0 bg-transparent">
                  <div className="edu-spec-label">Jam Operasional</div>
                  <div className="edu-card-desc">{address.detailHours}</div>
                </ListGroup.Item>
                <ListGroup.Item className="px-0 bg-transparent">
                  <div className="edu-spec-label">Kontak Informasi &amp; Reservasi</div>
                  <div className="edu-card-desc">{address.detailContact}</div>
                </ListGroup.Item>
                <ListGroup.Item className="px-0 bg-transparent">
                  <div className="edu-spec-label">Fasilitas Area</div>
                  <div className="edu-card-desc">{address.detailFacilities}</div>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={6}>
          <Card className="h-100 shadow-sm edu-surface-soft">
            <Card.Body className="p-4 d-flex flex-column justify-content-between">
              <div className="edu-prose">
                <h3 className="edu-card-title mb-3">{address.accessHeading}</h3>
                <p>{address.accessParagraph1}</p>
                <p>{address.accessParagraph2}</p>
              </div>
              <div className="p-3 edu-surface-card rounded edu-accent-border-start mt-3">
                <div className="edu-eyebrow mb-1">{address.meetingPointLabel}</div>
                <div className="edu-card-desc">{address.meetingPointDescription}</div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default AlamatPage;
