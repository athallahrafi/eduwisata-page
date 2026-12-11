import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import Row from 'react-bootstrap/Row';
import Col from 'react-bootstrap/Col';

function Wrap({ children, name }) {
  return (
    <>
      <Navbar expand="lg" fixed="top" bg="light" data-bs-theme="light" className="py-3 shadow-sm">
        <div className="mx-auto d-flex flex-wrap align-items-center justify-content-between" style={{ width: '60%' }}>
          <Navbar.Brand href="#home" className="fw-bold fs-4 fs-md-2">
            {name}
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="main-navbar" />
          <Navbar.Collapse id="main-navbar">
            <Nav className="ms-auto gap-lg-3">
              <Nav.Link href="#home">Home</Nav.Link>
              <Nav.Link href="#products">Products</Nav.Link>
              <Nav.Link href="#articles">Article</Nav.Link>
            </Nav>
          </Navbar.Collapse>
        </div>
      </Navbar>
      <main className="mx-auto" style={{ width: '60%', paddingTop: '100px' }}>
        <Container fluid className="px-0">
          <Row className="justify-content-center">
            <Col xs={12}>
              {children}
            </Col>
          </Row>
        </Container>
      </main>
      <footer className="bg-light text-dark mt-5 py-4">
        <div className="mx-auto" style={{ width: '60%' }}>
          <Row>
            <Col>
              <h5 className="text-dark">Contact Us</h5>
              <p className="text-dark-50">123 Main Street, City, Country</p>
            </Col>
            <Col>
              <h5 className="text-dark">Follow Us</h5>
              <p className="text-dark-50">Stay updated with our latest news and updates.</p>
            </Col>
            <Col>
              <h5 className="text-dark">Newsletter</h5>
              <p className="text-dark-50">Subscribe to our newsletter for the latest updates.</p>
            </Col>
          </Row>
          {/* <Nav defaultActiveKey="/home" className="flex-column">
            <Nav.Link href="/home" className="text-white">Active</Nav.Link>
            <Nav.Link eventKey="link-1" className="text-white-50">Link</Nav.Link>
            <Nav.Link eventKey="link-2" className="text-white-50">Link</Nav.Link>
            <Nav.Link eventKey="disabled" disabled>
              Disabled
            </Nav.Link>
          </Nav> */}
        </div>
      </footer>
    </>
  );
}

export default Wrap;