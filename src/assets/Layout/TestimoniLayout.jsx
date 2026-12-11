import Row from 'react-bootstrap/Row';

function TestimoniLayout({ children }) {
  return (
    <Row className="g-4 justify-content-center">
      {children}
    </Row>
  );
}

export default TestimoniLayout;