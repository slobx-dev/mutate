package com.mutate.idle;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BuzzPlugin.class);
        registerPlugin(RemindPlugin.class);
        super.onCreate(savedInstanceState);
        // Keep the game clear of the status bar, camera cutout and navigation bar.
        getWindow().getDecorView().setBackgroundColor(Color.parseColor("#04232a"));
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setAppearanceLightStatusBars(false);
        bars.setAppearanceLightNavigationBars(false);
        View root = findViewById(android.R.id.content);
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            Insets s = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            v.setPadding(s.left, s.top, s.right, s.bottom);
            return WindowInsetsCompat.CONSUMED;
        });
    }

    // Leaving the game (home, recents, screen off, ads) arms the saved reminder plan as real alarms; coming back clears them.
    @Override
    protected void onStart() {
        super.onStart();
        RemindCore.fg = true;
        try { RemindCore.disarm(this); } catch (Throwable t) { }
    }

    @Override
    protected void onStop() {
        RemindCore.fg = false;
        try { RemindCore.arm(this); } catch (Throwable t) { }
        super.onStop();
    }
}
