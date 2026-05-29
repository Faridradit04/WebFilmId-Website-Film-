const Loading = ({ label = "Loading WFilmID..." }) => {
    return (
        <div className="flex min-h-[320px] items-center justify-center">
            <div className="flex flex-col items-center gap-4 text-center">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#2e2e2e] border-t-[#b9f593]" />
                <p className="text-sm font-semibold text-neutral-300">{label}</p>
            </div>
        </div>
    );
};

export default Loading;
