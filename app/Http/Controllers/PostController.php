<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;

class PostController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Auth::user()->post()->latest();
        if($request->has('search') && $request->search != null){
            $query->whereAny(['titulo', 'contenido'], 'like', '%' . $request->search . '%');
        }
        $posts = $query->paginate(25)->toArray();
        return Inertia::render('posts/index', [
            'posts' => $posts,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        return Inertia::render('posts/create');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'titulo' => ['required', 'string', 'max:255'],
            'contenido' => ['required', 'string'],
            'status' => ['required', 'string'],
            'categoria' => ['required', 'string'],
            'image' => ['required', 'image', 'max:2048'],
        ]);

        $file = $request->file('image');
        $filePath = $file->store('posts', 'public');

        Post::create([
            'user_id' => auth()->user()->id,
            'titulo' => $request->titulo,
            'slug' => Str::slug($request->titulo),
            'contenido' => $request->contenido,
            'status' => $request->status,
            'categoria' => $request->categoria,
            'image' => $filePath,

        ]);

        return to_route('posts.index')->with('message', 'Post Creado Correctamente');
    }

    /**
     * Display the specified resource.
     */
    public function show(Post $post)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Post $post)
    {
        return Inertia::render('posts/edit', [
            'postData' => $post,
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Post $post)
    {
       $request->validate([
            'titulo' => ['required', 'string', 'max:255'],
            'contenido' => ['required', 'string'],
            'status' => ['required', 'string'],
            'categoria' => ['required', 'string'],
            'image' => ['nullable', 'image', 'max:2048'],
        ]);

        $filePath = $post->image;

        if($request->has('image') && $request->image != null){
            $file = $request->file('image');
            $filePath = $file->store('posts', 'public');
            Storage::disk('public')->delete($post->image);
        }

         $post->update([
            'titulo' => $request->titulo,
            'contenido' => $request->contenido,
            'status' => $request->status,
            'categoria' => $request->categoria,
            'image' => $filePath,

        ]);

        return to_route('posts.index')->with('message', 'Post Editado Correctamente');

    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Post $post)
    {
        if($post->image){
            Storage::disk('public')->delete($post->image);
        }
        $post->delete();

        /* return to_route('posts.index')->with('message', 'Post Eliminado Correctamente'); */
    }
}
