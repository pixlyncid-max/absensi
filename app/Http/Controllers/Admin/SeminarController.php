<?php

namespace App\Http\Controllers\Admin;

use App\Enums\SeminarStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreSeminarRequest;
use App\Http\Requests\Admin\UpdateSeminarRequest;
use App\Http\Resources\Admin\AdminSeminarResource;
use App\Models\Seminar;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class SeminarController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Seminar::class);

        $seminars = Seminar::query()
            ->withCount('attendances')
            ->orderByDesc('starts_at')
            ->paginate(10)
            ->withQueryString()
            ->through(fn (Seminar $seminar) => AdminSeminarResource::make($seminar)->resolve($request));

        return Inertia::render('Admin/Seminars/Index', [
            'seminars' => $seminars,
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Seminar::class);

        return Inertia::render('Admin/Seminars/Form', [
            'seminar' => null,
            'statusOptions' => $this->statusOptions(),
        ]);
    }

    public function store(StoreSeminarRequest $request): RedirectResponse
    {
        Gate::authorize('create', Seminar::class);

        $data = $request->safe()->except(['cover_image']);

        if ($request->hasFile('cover_image')) {
            $path = $request->file('cover_image')->store('seminars', 'public');
            $data['cover_image'] = '/storage/'.$path;
        }

        Seminar::query()->create($data);

        return redirect()
            ->route('admin.seminars.index')
            ->with('success', 'Seminar baru berhasil dibuat.');
    }

    public function edit(Request $request, Seminar $seminar): Response
    {
        Gate::authorize('update', $seminar);

        return Inertia::render('Admin/Seminars/Form', [
            'seminar' => AdminSeminarResource::make($seminar)->resolve($request),
            'statusOptions' => $this->statusOptions(),
        ]);
    }

    public function update(UpdateSeminarRequest $request, Seminar $seminar): RedirectResponse
    {
        Gate::authorize('update', $seminar);

        $data = $request->safe()->except(['cover_image', 'remove_cover']);

        if ($request->boolean('remove_cover') && $seminar->cover_image) {
            $this->deleteCoverFile($seminar->cover_image);
            $data['cover_image'] = null;
        }

        if ($request->hasFile('cover_image')) {
            if ($seminar->cover_image) {
                $this->deleteCoverFile($seminar->cover_image);
            }
            $path = $request->file('cover_image')->store('seminars', 'public');
            $data['cover_image'] = '/storage/'.$path;
        }

        $seminar->update($data);

        return redirect()
            ->route('admin.seminars.index')
            ->with('success', 'Data seminar berhasil diperbarui.');
    }

    public function toggleStatus(Seminar $seminar): RedirectResponse
    {
        Gate::authorize('update', $seminar);

        $nextStatus = $seminar->status === SeminarStatus::Open
            ? SeminarStatus::Closed
            : SeminarStatus::Open;

        $seminar->update(['status' => $nextStatus]);

        $message = $nextStatus === SeminarStatus::Open
            ? 'Absensi seminar berhasil dibuka.'
            : 'Absensi seminar berhasil ditutup.';

        return back()->with('success', $message);
    }

    public function destroy(Seminar $seminar): RedirectResponse
    {
        Gate::authorize('delete', $seminar);

        if ($seminar->cover_image) {
            $this->deleteCoverFile($seminar->cover_image);
        }

        $seminar->delete();

        return redirect()
            ->route('admin.seminars.index')
            ->with('success', 'Seminar berhasil dihapus.');
    }

    private function deleteCoverFile(string $coverUrl): void
    {
        if (str_starts_with($coverUrl, '/storage/')) {
            $relativePath = substr($coverUrl, strlen('/storage/'));
            Storage::disk('public')->delete($relativePath);
        }
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    private function statusOptions(): array
    {
        return array_map(
            fn (SeminarStatus $status) => [
                'value' => $status->value,
                'label' => $status->label(),
            ],
            SeminarStatus::cases(),
        );
    }
}
