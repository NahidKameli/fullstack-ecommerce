import React from 'react'

function AboutSection() {
    return (
        <section className="text-white w-[90%] md:w-[80%] relative m-auto text-center rounded-xl overflow-hidden">
            <div className="absolute inset-0">
                <img src="public/assets/Group-1723.svg" alt="" className="w-full h-full object-cover opacity-70" />
            </div>
            <div className="relative z-10 py-16 md:py-24 px-4">
                <h1 className="text-4xl md:text-5xl font-bold mb-4">درباره ما</h1>
                <p className="max-w-2xl mx-auto text-xl md:text-2xl">
                    کشف سفری‌های معنوی، بیداری درون و رسیدن به درک عمیق‌تری از وجود
                </p>
            </div>
        </section>
    );
}

export default AboutSection