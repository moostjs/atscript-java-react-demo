import { files, repository, type PageName } from '../source'

/** Which files of the repository a page is made of: for whoever wants to read on. */
export function MadeOf({ page }: { page: PageName }) {
  return (
    <p className="hint flex flex-wrap gap-x-$s">
      <span>Made of</span>
      {files[page].map(file => (
        <a
          key={file}
          href={`${repository}/blob/main/${file}`}
          target="_blank"
          className="font-mono underline decoration-current/30"
        >
          {file.split('/').pop()}
        </a>
      ))}
    </p>
  )
}
