import validator from "validator";

export default function DomainInput({
  domain,
  setDomain,
  formError,
  setFormError,
  hideLabel
}) {
  const validateDomain = (value) => {
    if (!value) {
      setFormError((prev) => ({ ...prev, domain: "Domain is required" }));
      return false;
    }
    if (
      !validator.isFQDN(value, {
        require_tld: true,   // must have a TLD like .com
        allow_underscores: false,
      })
    ) {
      setFormError((prev) => ({
        ...prev,
        domain: "Please enter a valid domain (e.g. example.com)",
      }));
      return false;
    }
    // ✅ clear domain error only
    setFormError((prev) => {
      const { domain, ...rest } = prev;
      return rest;
    });
    return true;
  };

  const handleChange = (e) => {
    const value = e.target.value.trim();
    setDomain(value);      // update parent state
    validateDomain(value); // update parent error state
  };

  return (
    <div className="flex flex-col space-y-2 w-full max-w-md">
      {!hideLabel && <label className="font-medium">Domain</label>}
      <input
        type="text"
        value={domain}
        onChange={handleChange}
        placeholder="example.com"
        className={`border rounded-lg px-3 py-2 focus:outline-none mt-2 ${
          formError.domain
            ? "border-red-500"
            : "border-gray-300 focus:border-blue-500"
        }`}
      />
      {formError.domain && (
        <p className="text-red-500 text-sm">{formError.domain}</p>
      )}
    </div>
  );
}
