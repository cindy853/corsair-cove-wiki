import { BuildingsPreview } from '@/components/home/structured-preview'

export default function BuildingsPage() {
  return (
    <>
      <h1 className="visually-hidden">Buildings</h1>
      <div className="home-page">
        <BuildingsPreview />
      </div>
    </>
  )
}
