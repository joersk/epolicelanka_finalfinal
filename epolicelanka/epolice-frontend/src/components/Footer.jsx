const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white text-sm px-6 py-10">
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <div>
          <h4 className="font-semibold mb-2">EPolice Lanka</h4>
          <p>Empowering digital law enforcement and citizen services.</p>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Quick Links</h4>
          <ul>
            <li><a href="/complaint" className="hover:underline">Submit Complaint</a></li>
            <li><a href="/pay-fine" className="hover:underline">Pay Fine</a></li>
            <li><a href="/clearance" className="hover:underline">Clearance Certificate</a></li>
            <li><a href="/track" className="hover:underline">Track Complaint</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-2">Contact</h4>
          <p>Email: support@epolice.lk</p>
          <p>Hotline: 119 / +94 11 2345678</p>
          <p>Address: Police HQ, Colombo</p>
        </div>
      </div>

      <p className="text-center mt-6 text-gray-400">© 2025 EPolice Lanka. All rights reserved.</p>
    </footer>
  );
};

export default Footer;
