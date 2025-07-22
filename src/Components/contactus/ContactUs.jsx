import React from 'react'

const ContactUs = () => {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="max-w-7xl mx-auto w-full">
                <section className="bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="px-8 py-12 md:px-12 md:py-16">
                        {/* Header Section */}
                        <div className="text-center mb-12">
                            <p className="text-sm font-medium text-blue-600 uppercase tracking-wide mb-3">
                                Contact us
                            </p>
                            <h1 className="text-3xl md:text-4xl font-semibold text-gray-900 mb-4">
                                Get in touch
                            </h1>
                            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                                Our friendly team is always here to chat.
                            </p>
                        </div>

                        {/* Contact Information Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {/* Email */}
                            <div className="text-center p-6 rounded-lg bg-gray-50 border border-gray-100">
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 text-blue-600 mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5"
                                        stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round"
                                            d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                                    </svg>
                                </div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">Email</h2>
                                <p className="text-gray-600 mb-3 text-sm">Our friendly team is here to help.</p>
                                <a href="mailto:hello@merakiui.com" className="text-blue-600 hover:text-blue-700 font-medium transition-colors">
                                    info@diacto.com
                                </a>
                            </div>

                            {/* Office */}
                            <div className="text-center p-6 rounded-lg bg-gray-50 border border-gray-100">
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 text-blue-600 mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5"
                                        stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round"
                                            d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                                    </svg>
                                </div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">Office</h2>
                                <p className="text-gray-600 mb-3 text-sm">Come say hello at our office.</p>
                                <p className="text-blue-600 font-medium text-sm leading-relaxed">
                                    512, Pyramid Axis,<br />
                                    Baner, Pune,
                                    Maharashtra, India
                                    411045
                                </p>
                            </div>

                            {/* Phone */}
                            <div className="text-center p-6 rounded-lg bg-gray-50 border border-gray-100">
                                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 text-blue-600 mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5"
                                        stroke="currentColor" className="w-6 h-6">
                                        <path strokeLinecap="round" strokeLinejoin="round"
                                            d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                                    </svg>
                                </div>
                                <h2 className="text-xl font-semibold text-gray-900 mb-2">Phone</h2>
                                <p className="text-gray-600 mb-3 text-sm">Mon-Fri from 9am to 6:30pm.</p>
                                <a href="tel:+15550000000" className="text-blue-600 hover:text-blue-700 font-medium transition-colors">
                                    +91 9411159854
                                </a>
                            </div>
                        </div>


                    </div>
                </section>
            </div>
        </div>
    )
}

export default ContactUs