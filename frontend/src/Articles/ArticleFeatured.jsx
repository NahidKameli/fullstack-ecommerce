import { useNavigate } from 'react-router-dom';

function ArticleFeatured() {
  const navigate = useNavigate();

  return (
    <section className="max-w-6xl mx-auto px-6 my-12">
      <h2 className="text-3xl md:text-4xl text-blue-600 font-bold mb-6">مقاله ویژه</h2>
      <div className="grid md:grid-cols-2 gap-6 bg-gray-50 rounded-xl shadow-md overflow-hidden">
        <div className="p-6 flex flex-col justify-between md:justify-evenly">
          <div>
            <h3 className="text-2xl md:text-3xl font-bold mb-3">
              
            </h3>
            <p className="text-gray-600 mb-4 text-xl md:text-2xl">
              
            </p>
          </div>
        </div>
        <img
          src="/public/assets/history-of-the-Law-of-Attraction.jpg"
          alt="مقاله ویژه"
          className="w-full h-full object-cover"
        />
      </div>
    </section>
  );
}
export default ArticleFeatured
