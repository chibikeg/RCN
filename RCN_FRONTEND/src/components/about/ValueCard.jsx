const ValueCard = ({ icon: Icon, title, description }) => {
  return (
    <div className="bg-white dark:bg-[#141F36] rounded-2xl border border-[rgba(20,33,61,0.08)] dark:border-white/10 p-6 sm:p-7 shadow-sm hover:border-[#D4A84F]/40 dark:hover:border-[#D4A84F]/40 hover:shadow-md transition-all duration-200 flex flex-col">
      <div className="w-12 h-12 rounded-xl bg-[#D4A84F]/15 text-[#14213D] dark:text-[#D4A84F] flex items-center justify-center mb-5 shrink-0">
        {Icon && <Icon className="w-6 h-6" aria-hidden="true" />}
      </div>
      <h3 className="font-display text-lg font-bold text-[#14213D] dark:text-white mb-2.5">
        {title}
      </h3>
      <p className="text-sm leading-relaxed text-[#6B7280] dark:text-[#D1D5DB]">
        {description}
      </p>
    </div>
  );
};

export default ValueCard;
