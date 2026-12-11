import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import Col from 'react-bootstrap/Col';

function Testimoni() {
  return (
    <Col xs="auto">
      <Card style={{ width: '12rem' }} className="h-100 mx-auto">
        <Card.Img variant="top" src="https://placehold.co/80x80" />
        <Card.Body className="d-flex flex-column">
          <Card.Title>KOL</Card.Title>
          <Card.Text>
            Some quick example text to build
          </Card.Text>
          <Button variant="success" className="fw-bold w-100 mt-auto">
            Lihat Detail
          </Button>
        </Card.Body>
      </Card>
    </Col>
  );
}

export default Testimoni;