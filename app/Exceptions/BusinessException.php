<?php

namespace App\Exceptions;

use Exception;

class BusinessException extends Exception
{
    public function render($request)
    {
        if ($request->wantsJson()) {
            return response()->json(['message' => $this->getMessage()], 422);
        }

        return redirect()->back()->withErrors(['error' => $this->getMessage()])->withInput();
    }
}
