import React from "react";
import ContactInfo from "./ContactInfo";
import ContactForm from "./ContactForm";

export default function ContactSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-gray-300 shadow-md rounded-xl p-6 sm:p-10 grid gap-8 md:grid-cols-2">
        <div>
          <p className="mb-6 text-gray-600 text-xl md:text-3xl">
            برای هر گونه سوال یا مشاوره، با ما در تماس باشید.
          </p>
          <ContactInfo />
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
